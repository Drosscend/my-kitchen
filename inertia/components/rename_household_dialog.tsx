import { Form } from '@adonisjs/inertia/react';
import { PencilIcon } from 'lucide-react';
import { useState } from 'react';
import { type Data } from '@generated/data';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { DialogClose, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';

export function RenameHouseholdDialog({ details }: { details: Data.Households.HouseholdDetails }) {
	const [isOpen, setOpen] = useState(false);

	return (
		<DialogSheet open={isOpen} onOpenChange={setOpen}>
			<DialogTrigger
				render={<Button variant="ghost" size="icon" aria-label="Renommer le foyer" className="text-muted-foreground" />}
			>
				<PencilIcon />
			</DialogTrigger>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">Renommer le foyer</DialogTitle>
				</DialogHeader>
				<Form
					route="households.update"
					routeParams={{ household: details.id }}
					errorBag="name"
					options={{ preserveScroll: true }}
					onSuccess={(page) => page.flash.error || setOpen(false)}
					className="flex flex-col gap-5"
				>
					{({ errors, processing }) => (
						<>
							<TextField name="name" label="Nom du foyer" defaultValue={details.name} required error={errors.name} />
							<div className="flex flex-wrap justify-end gap-2">
								<DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
								<Button type="submit" disabled={processing}>
									Enregistrer
								</Button>
							</div>
						</>
					)}
				</Form>
			</DialogSheetContent>
		</DialogSheet>
	);
}
