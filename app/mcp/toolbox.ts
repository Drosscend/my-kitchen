import { errors as vineErrors, type VineValidator } from '@vinejs/vine';
import { shoppingErrorMessages } from '#app/inventory/error_messages';
import { recipeErrorMessages, recipeRefusal } from '#app/recipes/error_messages';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { INGREDIENT_CATEGORY_VALUES } from '#inventory/domain/catalog';
import type { MemberHousehold } from '#households/queries/member_households_query';
import type { InvalidRecipeError } from '#recipes/domain/recipe';
import type { HttpContext } from '@adonisjs/core/http';
import type { I18n } from '@adonisjs/i18n';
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
				description: "L'id du foyer, donné par list_households. Facultatif quand l'utilisateur n'a qu'un foyer.",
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
		readonly i18n: I18n,
	) {}

	get categoryHelp() {
		return INGREDIENT_CATEGORY_VALUES.map((value) => `${value} (${this.i18n.t(`catalog.categories.${value}`)})`).join(
			', ',
		);
	}

	async inHousehold(
		household: string | undefined,
		work: (householdId: HouseholdIdentifier) => Promise<CallToolResult>,
	): Promise<CallToolResult> {
		if (household) {
			return this.households.some(({ id }) => id === household)
				? work(HouseholdIdentifier.fromString(household))
				: this.#error(`Foyer inconnu. ${this.#describeHouseholds()}`);
		}

		if (this.households.length === 1) {
			return work(HouseholdIdentifier.fromString(this.households[0].id));
		}

		return this.#error(
			`L'utilisateur a plusieurs foyers : demande-lui dans lequel agir, puis passe son id dans household. ${this.#describeHouseholds()}`,
		);
	}

	/**
	 * The payload is repeated as text for the clients that read nothing else.
	 */
	result(output: NonNullable<CallToolResult['structuredContent']>): CallToolResult {
		return { content: [{ type: 'text', text: JSON.stringify(output) }], structuredContent: output };
	}

	refusal(
		error:
			| { type: keyof typeof shoppingErrorMessages | keyof typeof recipeErrorMessages; id?: string; name?: string }
			| InvalidRecipeError,
	): CallToolResult {
		if (error.type === 'invalid_recipe') {
			return this.#error(recipeRefusal(error));
		}

		const message = { ...shoppingErrorMessages, ...recipeErrorMessages }[error.type];
		const subject = error.id ?? error.name;

		return this.#error(subject ? `${message} : ${subject}` : message);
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

					return this.#error('Erreur interne du serveur');
				}

				const messages: { field: string; message: string }[] = error.messages;

				return this.#error(messages.map(({ field, message }) => `${field} : ${message}`).join('\n'));
			}
		};
	}

	#error(message: string): CallToolResult {
		return { content: [{ type: 'text', text: message }], isError: true };
	}

	#describeHouseholds() {
		const households = this.households
			.map(({ id, name, isOwn }) => `${name} (id ${id}${isOwn ? ', le sien' : ''})`)
			.join(', ');

		return `Foyers : ${households}.`;
	}
}
