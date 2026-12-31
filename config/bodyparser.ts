import { defineConfig } from '@adonisjs/core/bodyparser';

const bodyParserConfig = defineConfig({
	allowedMethods: ['POST', 'PUT', 'PATCH', 'DELETE'],
	form: {
		convertEmptyStringsToNull: true,
		types: ['application/x-www-form-urlencoded'],
	},
	json: {
		limit: '1mb',
		convertEmptyStringsToNull: true,
		types: ['application/json', 'application/json-patch+json', 'application/vnd.api+json', 'application/csp-report'],
	},
	multipart: {
		types: ['multipart/form-data'],
		autoProcess: ['/households/:household/shopping/receipts'],
		limit: '6mb',
		maxFields: 20,
	},
});

export default bodyParserConfig;
