import { boringnodePreset } from '@boringnode/tooling/oxfmt';

export default boringnodePreset({
	ignorePatterns: [
		'**/.adonisjs/**',
		'**/package.json',
		'types/db.ts',
		'inertia/cn_tables.ts',
		'inertia/components/ui/**',
		'tools/oxlint/anti-slop/**',
	],
	sortImports: {
		groups: ['side_effect', 'builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'type', 'unknown'],
		internalPattern: ['#', '~/', '@generated'],
		newlinesBetween: false,
		order: 'asc',
	},
	sortTailwindcss: {
		stylesheet: './inertia/css/app.css',
	},
	// `.editorconfig` sets indent_size = 4, which OXFmt would read as the tab width and use to re-wrap lines.
	tabWidth: 2,
});
