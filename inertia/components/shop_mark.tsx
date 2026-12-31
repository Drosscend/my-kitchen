import { cn } from 'cn';
import { StoreIcon } from 'lucide-react';
import { groupKey } from '#core/shop_group';

/**
 * One file per chain, named after it. The logos stay the property of the shops, and only tell them apart. Inline, all of
 * them would load with the application.
 */
const LOGO_FILES = import.meta.glob<string>('../shops/*.webp', {
	query: '?url&no-inline',
	import: 'default',
	eager: true,
});

const SHOP_LOGOS = Object.entries(LOGO_FILES).map(([file, url]) => {
	const group = groupKey(file.slice('../shops/'.length, -'.webp'.length));

	return { group, url };
});

export function ShopMark({ name = '', className }: { name?: string; className?: string }) {
	const key = `${groupKey(name)} `;
	const logo = SHOP_LOGOS.find(({ group }) => key.startsWith(`${group} `));

	return (
		<span
			aria-hidden
			data-logo={logo ? '' : undefined}
			className={cn(
				'grid size-9.5 shrink-0 place-items-center rounded-[10px] border bg-muted text-muted-foreground data-logo:bg-white',
				className,
			)}
		>
			{logo ? <img src={logo.url} alt="" className="size-[76%] rounded-[15%]" /> : <StoreIcon className="size-[50%]" />}
		</span>
	);
}
