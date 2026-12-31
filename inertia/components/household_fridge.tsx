import { cn } from 'cn';
import { type ReactNode } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { type Swatch } from '~/lib/swatch';
import { useTranslate } from '~/lib/translate';

function Door() {
	return (
		<div
			aria-hidden
			className="absolute inset-0 overflow-hidden rounded-[1.25rem_1.25rem_0.875rem_0.875rem] bg-linear-90 from-[#e6e1d6] via-[#f7f5f0] via-14% to-[#e6e1d6] shadow-[inset_0_0_0_3px_rgb(255_255_255/0.55)]"
		>
			<span className="absolute inset-x-0 top-[27%] h-0.5 bg-[#d0c9b9] shadow-[0_1px_0_rgb(255_255_255/0.9)]" />
			<span className="absolute top-[9%] left-3.5 h-[12%] w-2 rounded-md bg-linear-90 from-[#a49c8b] via-[#e9e5dc] to-[#a49c8b] shadow-[0_4px_6px_-3px_rgb(41_35_30/0.5)]" />
			<span className="absolute top-[32%] left-3.5 h-[20%] w-2 rounded-md bg-linear-90 from-[#a49c8b] via-[#e9e5dc] to-[#a49c8b] shadow-[0_4px_6px_-3px_rgb(41_35_30/0.5)]" />
		</div>
	);
}

interface HouseholdFridgeProps {
	name: string;
	members: { name: string; swatch: Swatch }[];
	children: ReactNode;
	className?: string;
}

function HouseholdFridge({ name, members, children, className }: HouseholdFridgeProps) {
	return (
		<div
			className={cn(
				'@container relative isolate w-full rounded-[1.375rem_1.375rem_1rem_1rem] border-2 border-[#d5cebf] shadow-[0_34px_40px_-30px_rgb(41_35_30/0.65)] before:absolute before:-bottom-2.25 before:left-5.5 before:-z-10 before:h-2.25 before:w-6.5 before:rounded-b-[5px] before:bg-[#a79f8e] after:absolute after:right-5.5 after:-bottom-2.25 after:-z-10 after:h-2.25 after:w-6.5 after:rounded-b-[5px] after:bg-[#a79f8e]',
				className,
			)}
		>
			<Door />
			<p className="absolute inset-x-[16%] top-[8%] rotate-[-1.5deg] rounded-[4px_4px_12px_4px] bg-card py-[3.5cqw] text-center text-[8cqw] leading-none font-extrabold tracking-tight font-stretch-80% shadow-[0_8px_10px_-8px_rgb(41_35_30/0.55)]">
				{name}
			</p>
			<ul className="absolute inset-x-[14%] top-[31%] flex justify-around">
				{members.map((member) => (
					<li key={member.name} className="flex flex-col items-center gap-[1.5cqw]">
						<span
							aria-hidden
							data-swatch={member.swatch}
							className="grid size-[14cqw] place-items-center magnet text-[6cqw] font-extrabold"
						>
							{member.name.charAt(0)}
						</span>
						<span className="font-hand text-[7.5cqw] leading-none font-bold">{member.name}</span>
					</li>
				))}
			</ul>
			{children}
		</div>
	);
}

function Sheet({ title, className, children }: { title: string; className: string; children: ReactNode }) {
	return (
		<div
			className={cn(
				'absolute rounded-[4px_4px_12px_4px] bg-card px-[3.5cqw] pt-[4cqw] pb-[3cqw] shadow-[0_8px_10px_-8px_rgb(41_35_30/0.55)]',
				className,
			)}
		>
			<p className="mb-[1.5cqw] text-[4.2cqw] leading-tight font-bold">{title}</p>
			{children}
		</div>
	);
}

export function SharedFridge() {
	const t = useTranslate();

	return (
		<HouseholdFridge
			name="Foyer de Camille"
			members={[
				{ name: 'Camille', swatch: 'mustard' },
				{ name: 'Sam', swatch: 'cornflower' },
				{ name: 'Alix', swatch: 'tomato' },
			]}
			className="mx-auto aspect-5/7 max-w-105"
		>
			<Sheet title={t('fridges.shopping')} className="top-[56%] left-[13%] w-[35%] -rotate-2">
				<ul className="font-hand text-[6cqw] leading-[1.15] font-bold">
					<li>{t('fridges.milk')}</li>
					<li>{t('fridges.rice')}</li>
					<li>
						<s className="text-muted-foreground decoration-2">{t('fridges.lemons')}</s>
					</li>
					<li>{t('fridges.sponges')}</li>
				</ul>
			</Sheet>
			<Sheet title={t('fridges.to_finish')} className="top-[54.5%] left-[54%] w-[36%] rotate-2 bg-note-soon">
				<ul className="flex justify-between">
					{(['vegetables', 'dairy', 'fruits'] as const).map((category) => (
						<li key={category}>
							<CategoryMark category={category} className="size-[8.5cqw]" />
						</li>
					))}
				</ul>
			</Sheet>
			<Sheet title={t('fridges.recipes')} className="top-[73.5%] left-[53%] w-[38%] -rotate-1">
				<ul className="font-hand text-[6cqw] leading-[1.15] font-bold">
					<li>{t('fridges.ratatouille')}</li>
					<li>{t('fridges.pancakes')}</li>
				</ul>
			</Sheet>
		</HouseholdFridge>
	);
}

export function TwoFridges() {
	const t = useTranslate();

	return (
		<div className="grid grid-cols-2 items-end gap-4 sm:gap-8">
			<HouseholdFridge
				name="Foyer de Camille"
				members={[
					{ name: 'Camille', swatch: 'mustard' },
					{ name: 'Sam', swatch: 'cornflower' },
				]}
				className="aspect-3/4"
			>
				<Sheet title={t('fridges.shopping')} className="top-[60%] left-[14%] w-[36%] -rotate-2">
					<p className="font-hand text-[6cqw] leading-[1.15] font-bold">
						{t('fridges.milk')}
						<br />
						{t('fridges.rice')}
					</p>
				</Sheet>
			</HouseholdFridge>
			<HouseholdFridge
				name="Foyer de Hugo"
				members={[
					{ name: 'Hugo', swatch: 'sage' },
					{ name: 'Camille', swatch: 'mustard' },
				]}
				className="aspect-3/4"
			>
				<Sheet title={t('fridges.shopping')} className="top-[62%] left-[50%] w-[38%] rotate-2">
					<p className="font-hand text-[6cqw] leading-[1.15] font-bold">
						{t('fridges.butter')}
						<br />
						{t('fridges.tomatoes')}
					</p>
				</Sheet>
			</HouseholdFridge>
		</div>
	);
}
