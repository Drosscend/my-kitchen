import { type ReactNode } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select';
import { useTranslate } from '~/lib/translate';

interface CatalogSelectProps<T extends string> {
	options: { value: T; label: string }[];
	value: T;
	onValueChange: (value: T) => void;
	ariaLabel?: string;
	name?: string;
	allLabel?: string;
	icon?: (value: T) => ReactNode;
	triggerClassName?: string;
	opensOnMount?: boolean;
	onOpenChange?: (open: boolean) => void;
}

function openList(trigger: HTMLButtonElement | null) {
	trigger?.click();
}

export function CatalogSelect<T extends string>({
	options,
	value,
	onValueChange,
	ariaLabel,
	name,
	allLabel,
	icon,
	triggerClassName,
	opensOnMount,
	onOpenChange,
}: CatalogSelectProps<T>) {
	const t = useTranslate();

	const label =
		value === 'all' ? allLabel : (options.find((option) => option.value === value)?.label ?? t('common.choose'));

	return (
		<Select
			name={name}
			value={value}
			onValueChange={(next) => next !== null && onValueChange(next)}
			onOpenChange={onOpenChange}
		>
			<SelectTrigger
				ref={opensOnMount ? openList : undefined}
				aria-label={ariaLabel}
				className={triggerClassName ?? 'w-full'}
			>
				<SelectValue>
					{icon?.(value)}
					{label}
				</SelectValue>
			</SelectTrigger>
			<SelectContent
				align="start"
				initialFocus="[aria-selected=true]"
				className="w-max min-w-(--anchor-width) rounded-lg shadow-[0_12px_24px_-12px_rgb(74_55_40/0.45)] ring-input"
			>
				{allLabel && (
					<SelectItem value="all" label={allLabel}>
						{icon && <span className="w-6 shrink-0" />}
						{allLabel}
					</SelectItem>
				)}
				{options.map((option) => (
					<SelectItem key={option.value} value={option.value} label={option.label}>
						{icon && <span className="flex w-6 shrink-0 justify-center">{icon(option.value)}</span>}
						{option.label}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
