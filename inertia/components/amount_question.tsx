import { PencilIcon, ShoppingBasketIcon } from 'lucide-react';
import { useTranslate } from '~/lib/translate';

export function AmountQuestion({ kind }: { kind: 'wanted' | 'taken' }) {
	const t = useTranslate();
	const Icon = kind === 'wanted' ? PencilIcon : ShoppingBasketIcon;

	return (
		<p
			data-kind={kind}
			className="-mx-6 -mt-2 flex items-center gap-2.5 bg-note-low px-6 py-3 text-lg font-bold text-primary data-[kind=taken]:bg-note-ok data-[kind=taken]:text-sage-foreground"
		>
			<Icon aria-hidden className="size-6 shrink-0" />
			{t(`shopping.${kind}`)}
		</p>
	);
}
