import { Link } from '@adonisjs/inertia/react';
import {
	BookOpenIcon,
	CarrotIcon,
	ChevronRightIcon,
	type LucideIcon,
	PlugIcon,
	ShoppingBasketIcon,
	UserPlusIcon,
} from 'lucide-react';
import { type ReactElement, useState } from 'react';
import { client } from '~/client';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { Button } from '~/components/ui/button';
import { DialogClose, DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { type Swatch } from '~/lib/swatch';
import { trackEvent } from '~/lib/track_event';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

interface StarterProps {
	icon: LucideIcon;
	swatch: Swatch;
	title: string;
	text: string;
	link?: ReactElement;
	onClick: () => void;
}

function Starter({ icon: Icon, swatch, title, text, link, onClick }: StarterProps) {
	return (
		<li className="py-1">
			<Button
				variant="ghost"
				render={link}
				onClick={onClick}
				className="h-auto w-full gap-3.5 py-2.5 text-left whitespace-normal"
			>
				<span
					aria-hidden
					data-swatch={swatch}
					className="grid size-9 shrink-0 place-items-center rounded-full bg-(--swatch)/80"
				>
					<Icon className="size-5.5" strokeWidth={1.75} />
				</span>
				<span className="flex flex-1 flex-col">
					<span className="text-base font-semibold">{title}</span>
					<span className="font-normal text-muted-foreground">{text}</span>
				</span>
				<ChevronRightIcon className="text-muted-foreground" />
			</Button>
		</li>
	);
}

interface WelcomeDialogProps {
	defaultOpen: boolean;
	onAddIngredient: () => void;
}

export function WelcomeDialog({ defaultOpen, onAddIngredient }: WelcomeDialogProps) {
	const t = useTranslate();
	const household = useHousehold();
	const [open, setOpen] = useState(defaultOpen);

	function close() {
		document.cookie = `pantry-welcome=seen; path=/; max-age=${365 * 24 * 60 * 60}; samesite=lax`;
		setOpen(false);
	}

	function start(choice: 'ingredient' | 'shopping' | 'recipe' | 'sharing' | 'assistant') {
		trackEvent('welcome-start', { choice });
		close();
	}

	function skip() {
		trackEvent('welcome-skip');
		close();
	}

	return (
		<DialogSheet open={open} onOpenChange={skip}>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">{t('welcome.title')}</DialogTitle>
				</DialogHeader>
				<ul className="-mx-2.5 divide-y divide-dashed">
					<Starter
						icon={CarrotIcon}
						swatch="mustard"
						title={t('welcome.ingredient')}
						text={t('welcome.ingredient_why')}
						onClick={() => {
							start('ingredient');
							onAddIngredient();
						}}
					/>
					<Starter
						icon={ShoppingBasketIcon}
						swatch="cornflower"
						title={t('welcome.shopping')}
						text={t('welcome.shopping_why')}
						link={<Link route="shopping.index" routeParams={{ household: household.id }} />}
						onClick={() => start('shopping')}
					/>
					<Starter
						icon={BookOpenIcon}
						swatch="tomato"
						title={t('welcome.recipe')}
						text={t('welcome.recipe_why')}
						link={<Link route="recipes.create" routeParams={{ household: household.id }} />}
						onClick={() => start('recipe')}
					/>
					{household.isOwn && (
						<Starter
							icon={UserPlusIcon}
							swatch="cinnamon"
							title={t('welcome.household')}
							text={t('welcome.household_why')}
							link={<Link route="households.show" routeParams={{ household: household.id }} />}
							onClick={() => start('sharing')}
						/>
					)}
					<Starter
						icon={PlugIcon}
						swatch="sage"
						title={t('welcome.assistant')}
						text={t('welcome.assistant_why')}
						link={<Link href={`${client.urlFor('account.show')}#assistants`} />}
						onClick={() => start('assistant')}
					/>
				</ul>
				<DialogClose render={<Button variant="ghost" size="lg" className="text-muted-foreground" />}>
					{t('welcome.later')}
				</DialogClose>
			</DialogSheetContent>
		</DialogSheet>
	);
}
