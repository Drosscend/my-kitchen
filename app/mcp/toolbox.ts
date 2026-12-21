import { errors as vineErrors } from '@vinejs/vine';
import { shoppingErrorMessages } from '#app/inventory/error_messages';
import { invalidRecipeMessage, recipeErrorMessages } from '#app/recipes/error_messages';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { MemberHousehold } from '#households/queries/member_households_query';
import type { InvalidRecipeError } from '#recipes/domain/recipe';
import type { HttpContext } from '@adonisjs/core/http';
import type { CallToolResult, McpServer, StandardSchemaWithJSON } from '@modelcontextprotocol/server';

/**
 * An operation validates its own input: its tool advertises the JSON Schema of the validator and passes the
 * arguments on untouched, because what VineJS outputs, such as a date, is not a valid input for a second pass.
 */
export function operationInput<Validator extends StandardSchemaWithJSON>(validator: Validator) {
	const schema: StandardSchemaWithJSON<StandardSchemaWithJSON.InferInput<Validator>> = {
		'~standard': {
			version: 1,
			vendor: validator['~standard'].vendor,
			jsonSchema: validator['~standard'].jsonSchema,
			// SAFETY: the operation validates the value with the same validator before using it.
			validate: (value) => ({ value: value as StandardSchemaWithJSON.InferInput<Validator> }),
		},
	};

	return schema;
}

/**
 * What the tools of one request share: the households of the token's owner and the translation of an outcome.
 */
export class McpToolbox {
	constructor(
		readonly server: McpServer,
		readonly ctx: HttpContext,
		readonly households: MemberHousehold[],
	) {}

	/**
	 * Runs a tool in the household it names, or in the only one. With several and none named, it asks the assistant to
	 * ask the user.
	 */
	async inHousehold(
		household: string | undefined,
		work: (householdId: HouseholdIdentifier) => Promise<CallToolResult>,
	): Promise<CallToolResult> {
		if (household !== undefined) {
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
	 * The structured payload the output schema declares, plus the same payload as text for clients that read nothing
	 * else.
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
			return this.#error(invalidRecipeMessage(error));
		}

		const message = { ...shoppingErrorMessages, ...recipeErrorMessages }[error.type];
		const subject = error.id ?? error.name;

		return this.#error(subject ? `${message} : ${subject}` : message);
	}

	/**
	 * Answers invalid arguments with the messages of the operation, as a result the assistant can correct. Any other
	 * failure goes to the logs, since the SDK would otherwise send its message to the assistant.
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
