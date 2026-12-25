import { Checkbox } from '~/components/ui/checkbox';

interface CheckRowProps {
	label: string;
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
}

export function CheckRow({ label, checked, onCheckedChange }: CheckRowProps) {
	return (
		<label className="flex min-h-10 min-w-0 flex-1 cursor-pointer items-center gap-2.5">
			<Checkbox
				checked={checked}
				onCheckedChange={(next) => onCheckedChange(next === true)}
				className="size-5 cursor-pointer bg-card"
			/>
			<span className="truncate text-[15px] font-semibold peer-data-unchecked:text-muted-foreground">{label}</span>
		</label>
	);
}
