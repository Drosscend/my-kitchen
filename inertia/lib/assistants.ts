export const CHATGPT_PLUGINS_URL = 'https://chatgpt.com/plugins';

/**
 * Claude is the only one whose address fills the connector in.
 */
export function claudeConnectorUrl(mcpUrl: string) {
	const connector = new URLSearchParams({
		modal: 'add-custom-connector',
		connectorName: 'Mon Garde-Manger',
		connectorUrl: mcpUrl,
	});

	return `https://claude.ai/customize/connectors?${connector}`;
}
