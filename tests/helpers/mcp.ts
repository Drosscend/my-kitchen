import { authorize } from '#tests/helpers/oauth';
import type { User } from '#identity/domain/user';
import type { ApiClient, ApiResponse } from '@japa/api-client';

export async function issueToken(client: ApiClient, user: User) {
	const { tokens } = await authorize(client, user);

	return tokens.access_token;
}

interface ToolCall {
	name: string;
	arguments: object;
}

interface InitializeParams {
	protocolVersion: string;
	capabilities: object;
	clientInfo: { name: string; version: string };
}

type RpcParams = ToolCall | InitializeParams | Record<string, never>;

interface RpcResult {
	serverInfo?: { title?: string; websiteUrl?: string; icons?: { src: string }[] };
	instructions?: string;
	tools?: { name: string }[];
	isError?: boolean;
	content?: { text: string }[];
	structuredContent?: object;
}

/**
 * Speaks the 2025 flavor of the protocol, served statelessly: one
 * JSON-RPC request per POST, no session to open first.
 */
export function rpc(client: ApiClient, token: string | null, method: string, params: RpcParams) {
	const request = client
		.post('/mcp')
		.header('accept', 'application/json, text/event-stream')
		.header('mcp-protocol-version', '2025-11-25')
		.json({ jsonrpc: '2.0', id: 1, method, params });

	return token ? request.bearerToken(token) : request;
}

/**
 * The stateless legacy path answers over SSE: the result is the JSON of
 * the single data line.
 */
export function rpcResult(response: ApiResponse): RpcResult {
	const data = response
		.text()
		.split('\n')
		.find((line) => line.startsWith('data: '));

	if (!data) {
		throw new Error(`No JSON-RPC result in ${response.text().slice(0, 200)}`);
	}

	const message: { result?: RpcResult; error?: { message: string } } = JSON.parse(data.slice(6));

	if (!message.result) {
		throw new Error(`JSON-RPC error: ${message.error?.message}`);
	}

	return message.result;
}

export function structured<TOutput extends object>(response: ApiResponse) {
	// SAFETY: Each test reads the output its tool declares through outputSchema.
	return rpcResult(response).structuredContent as TOutput;
}

export function errorText(response: ApiResponse) {
	const result = rpcResult(response);

	if (!result.isError) {
		throw new Error('The tool call did not fail');
	}

	return result.content?.[0]?.text ?? '';
}
