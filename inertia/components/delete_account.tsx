import { Form } from '@adonisjs/inertia/react';
import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/react/radio';
import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { type Data } from '@generated/data';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { TextField } from '~/components/form_field';
import { SettingsCard, SettingsRow } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { DialogClose, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { Textarea } from '~/components/ui/textarea';
import { useTranslate } from '~/lib/translate';
import { dropSubscription } from '~/lib/use_push_subscription';

function focusOnMount(element: HTMLElement | null) {
	element?.focus();
}

export function DeleteAccount({
	account,
	departureReasons,
}: {
	account: Data.Identity.AccountDetails;
	departureReasons: string[];
}) {
	const t = useTranslate();
	const [isConfirming, setConfirming] = useState(false);
	const [reason, setReason] = useState<string | null>(null);
	const [comment, setComment] = useState('');

	function restart() {
		setConfirming(false);
		setReason(null);
		setComment('');
	}

	function skip() {
		setReason(null);
		setConfirming(true);
	}

	return (
		<SettingsCard destructive>
			<SettingsRow label={t('account.delete.label')}>
				<DialogSheet onOpenChange={(isOpen) => isOpen && restart()}>
					<DialogTrigger render={<Button variant="destructive" aria-label={t('account.delete.action')} />}>
						<Trash2Icon data-icon="inline-start" />
						{t('common.delete')}
					</DialogTrigger>
					<DialogSheetContent>
						<DialogHeader>
							<DialogTitle className="text-xl font-extrabold">
								{isConfirming ? t('account.delete.confirm_title') : t('account.delete.reason_title')}
							</DialogTitle>
						</DialogHeader>
						{!isConfirming && (
							<>
								<div className="flex flex-col gap-2">
									<RadioGroup
										aria-label={t('account.delete.reason_title')}
										value={reason}
										onValueChange={setReason}
										className="flex flex-col gap-2"
									>
										{departureReasons.map((value) => (
											<label
												key={value}
												data-swatch="tomato"
												className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-base leading-snug font-medium has-data-checked:border-input has-data-checked:bg-note-soon"
											>
												<Radio
													value={value}
													className="size-5 shrink-0 rounded-full border-[1.5px] border-input outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-transparent"
												>
													<RadioIndicator className="-m-[1.5px] block size-5 magnet" />
												</Radio>
												{t(`account.departure_reasons.${value}`)}
											</label>
										))}
									</RadioGroup>
									{reason === 'other' && (
										<Textarea
											aria-label={t('account.delete.comment')}
											placeholder={t('account.delete.comment_placeholder')}
											maxLength={1000}
											value={comment}
											onChange={(event) => setComment(event.target.value)}
											className="max-h-56 min-h-28 resize-none ruled bg-local px-3 py-0 leading-7 md:text-base md:leading-7"
										/>
									)}
								</div>
								<div className="flex justify-end gap-2 max-sm:*:flex-1">
									<Button variant="outline" size="lg" onClick={skip}>
										{t('account.delete.skip')}
									</Button>
									<Button size="lg" disabled={!reason} onClick={() => setConfirming(true)}>
										{t('account.delete.continue')}
									</Button>
								</div>
							</>
						)}
						{isConfirming && (
							<Form
								route="account.destroy"
								errorBag="delete"
								onSuccess={dropSubscription}
								options={{ preserveScroll: true }}
								className="flex flex-col gap-5"
							>
								{({ errors, processing }) => (
									<>
										{reason && <input type="hidden" name="reason" value={reason} />}
										{reason === 'other' && <input type="hidden" name="comment" value={comment} />}
										<p ref={focusOnMount} tabIndex={-1} className="text-muted-foreground outline-none">
											{t('account.delete.consequence')}
										</p>
										{account.hasPassword ? (
											<TextField
												type="password"
												name="password"
												label={t('common.password')}
												autoComplete="current-password"
												required
												error={errors.password}
											/>
										) : (
											<TextField
												type="email"
												name="email"
												label={t('account.delete.account_email')}
												autoComplete="off"
												required
												error={errors.email}
											/>
										)}
										<div className="flex flex-wrap justify-end gap-2">
											<DialogClose render={<Button variant="outline" size="lg" />}>{t('common.cancel')}</DialogClose>
											<Button type="submit" variant="destructive" size="lg" disabled={processing}>
												{t('account.delete.action')}
											</Button>
										</div>
									</>
								)}
							</Form>
						)}
					</DialogSheetContent>
				</DialogSheet>
			</SettingsRow>
		</SettingsCard>
	);
}
