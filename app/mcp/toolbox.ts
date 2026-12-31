import { errors as vineErrors, type VineValidator } from '@vinejs/vine';
import { refusalText, type Refusal } from '#app/shared/refusals';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { CATEGORY_GUIDE, INGREDIENT_CATEGORY_VALUES } from '#inventory/domain/catalog';
import type { MemberHousehold } from '#households/queries/member_households_query';
import type { InvalidRecipeError } from '#recipes/domain/recipe';
import type { HttpContext } from '@adonisjs/core/http';
import type { CallToolResult, McpServer, StandardSchemaWithJSON } from '@modelcontextprotocol/server';
import type { Infer, InferInput, SchemaTypes } from '@vinejs/vine/types';

interface FieldHint {
	description?: string;
	format?: string;
	exclusiveMinimum?: number;
	minItems?: number;
}

interface AdvertisedField extends FieldHint {
	type?: string;
	properties?: Record<string, AdvertisedField>;
	required?: string[];
	items?: AdvertisedField;
}

type HouseholdInput<Input> = Omit<Input, 'householdId'> & { household?: string };

/**
 * The arguments are passed on untouched: what VineJS outputs, such as a date, is not a valid input for a second pass. A
 * `meta` on the validator would let null in, so the hints complete the schema of a field under its path.
 */
export function operationInput<Schema extends SchemaTypes>(
	validator: VineValidator<Schema, undefined>,
	hints: Record<string, FieldHint> = {},
) {
	// SAFETY: VineJS describes a validator as the JSON Schema of an object.
	const { properties, required, ...rest } = structuredClone(validator.toJSONSchema()) as AdvertisedField;
	const { householdId: _, ...fields } = properties ?? {};

	const advertised: AdvertisedField = {
		...rest,
		properties: {
			household: {
				type: 'string',
				description: 'The id of the household, given by list_households. Optional when the user has only one.',
			},
			...fields,
		},
		required: required?.filter((field) => field !== 'householdId'),
	};

	for (const [path, hint] of Object.entries(hints)) {
		const field = path
			.split('.')
			.reduce<AdvertisedField | undefined>((parent, key) => (parent?.items ?? parent)?.properties?.[key], advertised);

		if (!field) {
			throw new Error(`No field ${path} to describe to the assistant`);
		}

		Object.assign(field, hint);
	}

	const schema: StandardSchemaWithJSON<HouseholdInput<InferInput<typeof validator>>> = {
		'~standard': {
			version: 1,
			vendor: validator['~standard'].vendor,
			jsonSchema: { input: () => ({ ...advertised }), output: () => ({ ...advertised }) },
			// SAFETY: the operation validates the value with the same validator before using it.
			validate: (value) => ({ value: value as HouseholdInput<InferInput<typeof validator>> }),
		},
	};

	return schema;
}

/**
 * VineJS gives the path of an error as a text, where the SDK reads a list.
 */
export function toolSchema<Schema extends SchemaTypes>(validator: VineValidator<Schema, undefined>) {
	const { vendor, jsonSchema } = validator['~standard'];

	const schema: StandardSchemaWithJSON<InferInput<typeof validator>, Infer<typeof validator>> = {
		'~standard': {
			version: 1,
			vendor,
			jsonSchema: { input: jsonSchema.input, output: jsonSchema.input },
			async validate(value) {
				const [error, output] = await validator.tryValidate(value, { meta: undefined });

				if (!error) {
					return { value: output };
				}

				const messages: { field: string; message: string }[] = error.messages;

				return { issues: messages.map(({ field, message }) => ({ message, path: [field] })) };
			},
		},
	};

	return schema;
}

export class McpToolbox {
	constructor(
		readonly server: McpServer,
		readonly ctx: HttpContext,
		readonly households: MemberHousehold[],
	) {}

	get i18n() {
		return this.ctx.i18n;
	}

	get categoryHelp() {
		const categories = INGREDIENT_CATEGORY_VALUES.map(
			(value) => `${value} (${this.i18n.t(`catalog.categories.${value}`)})`,
		);

		return `${categories.join(', ')}. ${CATEGORY_GUIDE}`;
	}

	async inHousehold(
		household: string | undefined,
		work: (householdId: HouseholdIdentifier) => Promise<CallToolResult>,
	): Promise<CallToolResult> {
		if (household) {
			return this.households.some(({ id }) => id === household)
				? work(HouseholdIdentifier.fromString(household))
				: this.#error(`Unknown household. ${this.#describeHouseholds()}`);
		}

		if (this.households.length === 1) {
			return work(HouseholdIdentifier.fromString(this.households[0].id));
		}

		return this.#error(
			`The user has several households: ask in which one to act, then pass its id in household. ${this.#describeHouseholds()}`,
		);
	}

	/**
	 * The payload is repeated as text for the clients that read nothing else.
	 */
	result(output: NonNullable<CallToolResult['structuredContent']>): CallToolResult {
		return { content: [{ type: 'text', text: JSON.stringify(output) }], structuredContent: output };
	}

	refusal(error: { type: Refusal; id?: string; name?: string } | InvalidRecipeError): CallToolResult {
		const message = refusalText(this.i18n, error);
		const subject = error.type === 'invalid_recipe' ? null : (error.id ?? error.name);

		return this.#error(subject ? `${message} (${subject})` : message);
	}

	/**
	 * The SDK would send the message of an unexpected failure to the assistant: it goes to the logs instead.
	 */
	guard<Input>(handler: (input: Input) => Promise<CallToolResult>) {
		return async (input: Input): Promise<CallToolResult> => {
			try {
				return await handler(input);
			} catch (error) {
				if (!(error instanceof vineErrors.E_VALIDATION_ERROR)) {
					this.ctx.logger.error({ err: error }, 'MCP tool failed');

					return this.#error('Internal server error');
				}

				const messages: { field: string; message: string }[] = error.messages;

				return this.#error(messages.map(({ field, message }) => `${field}: ${message}`).join('\n'));
			}
		};
	}

	#error(message: string): CallToolResult {
		return { content: [{ type: 'text', text: message }], isError: true };
	}

	#describeHouseholds() {
		const households = this.households
			.map(({ id, name, isOwn }) => `${name} (id ${id}${isOwn ? ', their own' : ''})`)
			.join(', ');

		return `Households: ${households}.`;
	}
}
