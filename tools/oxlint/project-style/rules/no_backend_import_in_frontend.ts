import { defineRule } from '@oxlint/plugins';
import { isImportPath } from '../import_source.ts';

/**
 * Guards the server/client boundary. The subpath imports of package.json
 * resolve to server code that must never reach the browser bundle. The
 * exception is utils/, plain functions written for both sides.
 */
export const noBackendImportInFrontendRule = defineRule({
	meta: {
		type: 'problem',
		docs: { description: 'Disallow importing server modules from the Inertia client.' },
		messages: {
			backendImport: 'The client cannot import "{{source}}"; only #utils/* crosses the server boundary.',
		},
	},
	createOnce(context) {
		return {
			ImportDeclaration(node) {
				const source = node.source.value;

				if (!isImportPath(source) || !source.startsWith('#') || source.startsWith('#utils/')) {
					return;
				}

				context.report({ node: node.source, messageId: 'backendImport', data: { source } });
			},
		};
	},
});
