import { Form } from '@adonisjs/inertia/react';
import { PencilIcon } from 'lucide-react';
import { useState } from 'react';
import { type Data } from '@generated/data';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { DialogClose, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { useTranslate } from '~/lib/translate';

export function RenameHouseholdDialog({ household }: { household: Data.Households.HouseholdOverview }) {
	const t = useTranslate();
	const [isOpen, setOpen] = useState(false);

	return (
		<DialogSheet open={isOpen} onOpenChange={setOpen}>
			<DialogTrigger
				render={
					<Button variant="ghost" size="icon" aria-label={t('households.rename')} className="text-muted-foreground" />
				}
			>
				<PencilIcon />
			</DialogTrigger>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">{t('households.rename')}</DialogTitle>
				</DialogHeader>
				<Form
					route="households.update"
					routeParams={{ household: household.id }}
					errorBag="name"
					options={{ preserveScroll: true }}
					onSuccess={(page) => page.flash.error || setOpen(false)}
					className="flex flex-col gap-5"
				>
					{({ errors, processing }) => (
						<>
							<TextField
								name="name"
								label={t('households.name')}
								defaultValue={household.name}
								required
								error={errors.name}
							/>
							<div className="flex flex-wrap justify-end gap-2">
								<DialogClose render={<Button variant="outline" size="lg" />}>{t('common.cancel')}</DialogClose>
								<Button type="submit" size="lg" disabled={processing}>
									{t('common.save')}
								</Button>
							</div>
						</>
					)}
				</Form>
			</DialogSheetContent>
		</DialogSheet>
	);
}
