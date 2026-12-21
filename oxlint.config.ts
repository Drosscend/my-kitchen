import { boringnodePreset } from '@boringnode/tooling/oxlint';

export default boringnodePreset({
	react: true,
	ignorePatterns: [
		'**/.adonisjs/**',
		'types/db.ts',
		'inertia/cn_tables.ts',
		// shadcn components, kept diffable with the registry.
		'inertia/components/ui/**',
	],
	plugins: ['unicorn'],
	jsPlugins: [{ name: 'project-style', specifier: './tools/oxlint/project-style/index.ts' }],
	settings: {
		react: { version: '19.2.8' },
	},
	rules: {
		'anti-slop/no-runtime-typeof': ['error', { allowInTypeGuards: true }],
		'no-restricted-imports': [
			'error',
			{
				name: 'date-fns',
				message: 'Import it from #utils/dates, which sets its defaults.',
			},
		],
		'project-style/no-em-dash': 'error',
		'project-style/no-ui-arrow': 'error',
		'project-style/require-lucide-icon-suffix': 'error',
		// createInertiaApp takes its page component through a children prop.
		'react/no-children-prop': 'off',
		'react/rules-of-hooks': 'error',
		'react/self-closing-comp': 'error',
		'unicorn/filename-case': ['error', { case: 'snakeCase' }],
		'unicorn/prefer-node-protocol': 'error',
	},
	overrides: [
		{
			files: ['utils/dates.ts'],
			rules: { 'no-restricted-imports': 'off' },
		},
		{
			files: ['src/**/*.ts'],
			rules: {
				'project-style/capability-dependency-order': 'error',
				'project-style/no-app-import-in-core': 'error',
			},
		},
		{
			files: ['inertia/**/*.{ts,tsx}'],
			rules: {
				// Only on the client: a constructor-injected type is also a runtime
				// value, so the rule would break the container everywhere else.
				'typescript/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
				'project-style/no-backend-import-in-frontend': 'error',
				'project-style/no-react-compiler-hooks': 'error',
				'project-style/prefer-adonisjs-inertia-component': 'error',
			},
		},
		{
			// Starter kit files, kept diffable with upstream.
			files: ['bin/**', 'ace.js'],
			rules: { 'unicorn/no-useless-spread': 'off' },
		},
		{
			// The status page table is keyed by the range type AdonisJS
			// declares. handle() and report() take the raw throw value, as
			// declared by the ExceptionHandler they override.
			files: ['app/exceptions/handler.ts'],
			rules: {
				'anti-slop/no-known-value-widening': 'off',
				'anti-slop/no-unknown-parameters': 'off',
			},
		},
		{
			// The Button that renders these links gives them their text.
			files: ['inertia/components/connector_guide.tsx', 'inertia/components/google_sign_in.tsx'],
			rules: { 'jsx-a11y/control-has-associated-label': 'off' },
		},
		{
			// The focus follows what was just asked for: a new recipe, step, title or timer.
			files: ['inertia/recipes/recipe_editor.tsx', 'inertia/recipes/step_editor.tsx'],
			rules: { 'jsx-a11y/no-autofocus': 'off' },
		},
		{
			// The ingredients suggested in a step: the focus stays in the editor,
			// which no native list allows.
			files: ['inertia/recipes/step_editor.tsx'],
			rules: {
				'jsx-a11y/no-noninteractive-element-to-interactive-role': 'off',
				'jsx-a11y/prefer-tag-over-role': 'off',
			},
		},
		{
			// AdonisJS passes its PageObject, which lacks fields of the Page
			// createInertiaApp expects, such as rememberedState.
			files: ['inertia/ssr.tsx'],
			rules: { 'typescript/no-explicit-any': 'off' },
		},
	],
});
