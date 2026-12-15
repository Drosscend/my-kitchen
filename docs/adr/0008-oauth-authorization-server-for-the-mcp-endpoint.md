# Authorize MCP clients through an embedded OAuth server

Claude and ChatGPT only connect to an MCP server through OAuth 2.1 with PKCE, discovered from the endpoint. The application embeds that server with oidc-provider under `/oauth` and stores its artifacts in `oauth_models`, identifiers hashed. Access tokens are opaque and checked against storage, so revoking a connection or deleting the account cuts access at once. The consent page sits behind the application session: there is no second login.
