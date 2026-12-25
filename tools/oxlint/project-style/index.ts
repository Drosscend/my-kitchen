import { eslintCompatPlugin } from '@oxlint/plugins';
import { noEmDashRule } from './rules/no_em_dash.ts';
import { noUiArrowRule } from './rules/no_ui_arrow.ts';
import { requireLucideIconSuffixRule } from './rules/require_lucide_icon_suffix.ts';

const projectStylePlugin = eslintCompatPlugin({
	meta: { name: 'project-style' },
	rules: {
		'no-em-dash': noEmDashRule,
		'no-ui-arrow': noUiArrowRule,
		'require-lucide-icon-suffix': requireLucideIconSuffixRule,
	},
});

export default projectStylePlugin;
