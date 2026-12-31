import { cn } from 'cn';
import { type ReactNode } from 'react';
import { type Swatch } from '~/lib/swatch';
import { useTranslate } from '~/lib/translate';

interface HouseholdFridgeProps {
	name: string;
	members: { name: string; swatch: Swatch }[];
	children: ReactNode;
	className?: string;
}

function HouseholdFridge({ name, members, children, className }: HouseholdFridgeProps) {
	return (
		<div className={cn('@container relative w-full font-hand leading-none font-bold text-primary', className)}>
			<img
				src="/landing/fridge-closed.svg"
				width={560}
				height={720}
				alt=""
				className="h-auto w-full drop-shadow-[0_14px_12px_rgb(74_55_40/0.3)]"
			/>
			<span
				aria-hidden
				data-swatch="tomato"
				className="absolute -top-[1cqw] left-1/2 size-[5cqw] -translate-x-1/2 magnet"
			/>
			<p className="absolute inset-x-[21%] top-[12.5%] rotate-[-1.5deg] text-center text-[9cqw]">
				<span className="box-decoration-clone px-[0.2em] highlight">{name}</span>
			</p>
			<ul className="absolute inset-x-[22%] top-[28.5%] flex justify-around">
				{members.map((member) => (
					<li key={member.name} className="flex flex-col items-center gap-[1.5cqw]">
						<span
							aria-hidden
							data-swatch={member.swatch}
							className="grid size-[12cqw] place-items-center magnet font-sans text-[5.5cqw] font-extrabold text-foreground"
						>
							{member.name.charAt(0)}
						</span>
						<span className="text-[7cqw]">{member.name}</span>
					</li>
				))}
			</ul>
			{children}
		</div>
	);
}

function Paper({ title, className, children }: { title: string; className: string; children: ReactNode }) {
	return (
		<div
			className={cn(
				'rounded-[2%_5%_3%_6%/4%_2%_5%_3%] border-[0.45cqw] border-primary bg-card px-[2cqw] pt-[2cqw] pb-[2.5cqw] text-[5.3cqw]',
				className,
			)}
		>
			<p className="mb-[1.5cqw] underline decoration-[0.35cqw] underline-offset-[0.9cqw]">{title}</p>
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
			className="mx-auto max-w-115 rotate-1"
		>
			<Paper title={t('fridges.shopping')} className="absolute top-[49.5%] left-[22%] w-[31%] -rotate-2">
				<ul>
					<li>{t('fridges.milk')}</li>
					<li>{t('fridges.rice')}</li>
					<li>
						<s className="decoration-2">{t('fridges.lemons')}</s>
					</li>
					<li>{t('fridges.sponges')}</li>
				</ul>
			</Paper>
			<div className="absolute top-[48%] left-[55.5%] flex w-[31%] flex-col gap-[3cqw]">
				<Paper title={t('fridges.to_finish')} className="rotate-2 bg-note-soon">
					<ul>
						<li>{t('fridge.products.spinach')}</li>
						<li>{t('fridge.products.yogurts')}</li>
					</ul>
				</Paper>
				<Paper title={t('fridges.recipes')} className="-rotate-1">
					<ul>
						<li>{t('fridges.ratatouille')}</li>
						<li>{t('fridges.pancakes')}</li>
					</ul>
				</Paper>
			</div>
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
				className="-rotate-1"
			>
				<Paper title={t('fridges.shopping')} className="absolute top-[53%] left-[24%] w-[44%] -rotate-2 text-[7.5cqw]">
					<p>
						{t('fridges.milk')}
						<br />
						{t('fridges.rice')}
					</p>
				</Paper>
			</HouseholdFridge>
			<HouseholdFridge
				name="Foyer de Hugo"
				members={[
					{ name: 'Hugo', swatch: 'sage' },
					{ name: 'Camille', swatch: 'mustard' },
				]}
				className="rotate-1"
			>
				<Paper title={t('fridges.shopping')} className="absolute top-[53%] left-[40%] w-[44%] rotate-2 text-[7.5cqw]">
					<p>
						{t('fridges.butter')}
						<br />
						{t('fridges.tomatoes')}
					</p>
				</Paper>
			</HouseholdFridge>
		</div>
	);
}
