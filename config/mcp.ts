import { appUrl } from '#config/app';

/**
 * The MCP endpoint is the only resource the authorization server issues
 * tokens for, under a single scope.
 */
export const mcpResourceUrl = new URL('/mcp', appUrl).href;
export const MCP_SCOPE = 'mcp';
