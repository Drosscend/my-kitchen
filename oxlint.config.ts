import { boringnodePreset } from '@boringnode/tooling/oxlint';
import type { OxlintOverride } from 'oxlint';

// From the lowest to the highest: a capability only imports those before it (ADR 0015).
const capabilities = ['identity', 'households', 'inventory', 'recipes', 'cooking', 'notifications'];

const deliveryImports = { regex: '^(#app/|~/)', message: 'src never imports the delivery layer (ADR 0015).' };

function importsAbove(files: string[], above: string[], below: string[]): OxlintOverride {
	return {
		files,
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						deliveryImports,
						...(above.length > 0
							? [
									{
										regex: `^#(${above.join('|')})/`,
										message: `Capabilities depend one way: ${capabilities.join(', ')} (ADR 0015).`,
									},
								]
							: []),
						...(below.length > 0
							? [
									{
										regex: `^#(${below.join('|')})/repositories/`,
										message: 'A capability never uses the repositories of another (ADR 0015).',
									},
								]
							: []),
					],
				},
			],
		},
	};
}

export default boringnodePreset({
	react: true,
	ignorePatterns: [
		'**/.adonisjs/**',
		'**/build/**',
		'**/node_modules/**',
		'**/public/assets/**',
		'**/tmp/**',
		'.claude/**',
		'types/db.ts',
		'inertia/cn_tables.ts',
		// shadcn components, kept diffable with the registry.
		'inertia/components/ui/**',
	],
	plugins: ['unicorn', 'import'],
	jsPlugins: [{ name: 'project-style', specifier: './tools/oxlint/project-style/index.ts' }],
	options: { denyWarnings: true, typeAware: true },
	settings: {
		react: { version: '19.3.1' },
	},
	rules: {
		'anti-slop/no-runtime-typeof': ['error', { allowInTypeGuards: true }],
		'arrow-body-style': ['error', 'as-needed'],
		'import/no-cycle': 'error',
		'no-inline-comments': 'error',
		'no-negated-condition': 'error',
		'no-shadow': 'error',
		'project-style/no-em-dash': 'error',
		'project-style/no-ui-arrow': 'error',
		'project-style/require-lucide-icon-suffix': 'error',
		'react/rules-of-hooks': 'error',
		'react/self-closing-comp': 'error',
		'unicorn/catch-error-name': 'error',
		'unicorn/filename-case': ['error', { case: 'snakeCase' }],
		'unicorn/no-array-for-each': 'error',
		'unicorn/prefer-at': 'error',
		'unicorn/prefer-node-protocol': 'error',
		'unicorn/prefer-spread': 'error',
		'unicorn/prefer-ternary': 'error',
	},
	overrides: [
		importsAbove(['src/core/**', 'src/shared/**'], capabilities, []),
		...capabilities.map((capability, rank) =>
			importsAbove([`src/${capability}/**`], capabilities.slice(rank + 1), capabilities.slice(0, rank)),
		),
		{
			files: ['inertia/**/*.{ts,tsx}'],
			rules: {
				// Only on the client: a constructor-injected type is also a runtime
				// value, so the rule would break the container everywhere else.
				'typescript/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
				'no-restricted-imports': [
					'error',
					{
						paths: [
							{
								name: 'react',
								importNames: ['memo', 'useCallback', 'useMemo'],
								message: 'The React compiler memoizes this build.',
							},
							{
								name: '@inertiajs/react',
								importNames: ['Form', 'Link'],
								message: 'Import it from @adonisjs/inertia/react, whose routes are typed.',
							},
							{
								name: '~/components/ui/dialog',
								importNames: ['DialogContent'],
								message: 'Use DialogSheetContent, docked to the bottom on phones.',
							},
							{
								name: '~/components/ui/alert-dialog',
								importNames: ['AlertDialogContent'],
								message: 'Use AlertSheetContent, docked to the bottom on phones.',
							},
						],
						patterns: [{ group: ['#*/**', '!#core/**'], message: 'Only #core/* crosses the server boundary.' }],
					},
				],
			},
		},
		{
			// AlertSheetContent itself.
			files: ['inertia/components/alert_sheet.tsx'],
			rules: { 'no-restricted-imports': 'off' },
		},
		{
			// handle() and report() take the raw throw value, as declared by
			// the ExceptionHandler they override.
			files: ['app/shared/exceptions/handler.ts'],
			rules: {
				'anti-slop/no-unknown-parameters': 'off',
			},
		},
		{
			// The Button or the menu item that renders these links gives them their text.
			files: [
				'inertia/components/connector_guide.tsx',
				'inertia/components/welcome_assistant.tsx',
				'inertia/components/google_sign_in.tsx',
				'inertia/components/language_menu.tsx',
			],
			rules: { 'jsx-a11y/control-has-associated-label': 'off' },
		},
		{
			// The focus follows what was just asked for: a new recipe, step, title or timer, or the code of a mail.
			files: [
				'inertia/components/recipe_editor.tsx',
				'inertia/components/step_editor.tsx',
				'inertia/pages/auth/verify_email.tsx',
			],
			rules: { 'jsx-a11y/no-autofocus': 'off' },
		},
		{
			// The ingredients suggested in a step: the focus stays in the editor,
			// which no native list allows.
			files: ['inertia/components/step_editor.tsx'],
			rules: {
				'jsx-a11y/no-noninteractive-element-to-interactive-role': 'off',
				'jsx-a11y/prefer-tag-over-role': 'off',
			},
		},
		{
			// The original method is kept to be put back, or called with its own `this`.
			files: [
				'app/oauth/provider.ts',
				'tests/functional/identity/google_sign_in.spec.ts',
				'tests/unit/shared/send_mail_job.spec.ts',
			],
			rules: { 'typescript/unbound-method': 'off' },
		},
		{
			// AdonisJS passes its PageObject, which lacks fields of the Page
			// createInertiaApp expects, such as rememberedState.
			files: ['inertia/ssr.tsx'],
			rules: { 'typescript/no-explicit-any': 'off' },
		},
	],
});
