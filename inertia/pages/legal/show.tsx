import { Link } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { type ReactNode } from 'react';
import { defaultLocale } from '#core/domain/locale';
import { Page, PageHeader } from '~/components/page';
import { RichText } from '~/components/rich_text';
import { Seo, type SeoMeta } from '~/components/seo';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

const CONTACT_EMAIL = 'contact@kevin-dev.com';

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
	return (
		<section id={id} className="scroll-mt-6 space-y-3 border-t pt-8 first:border-t-0 first:pt-0">
			<h2 className="text-2xl">{title}</h2>
			{children}
		</section>
	);
}

function Subsection({ title, children }: { title: string; children: ReactNode }) {
	return (
		<div className="space-y-2 pt-3">
			<h3 className="text-lg">{title}</h3>
			{children}
		</div>
	);
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
	return (
		<a href={href} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
			{children}
		</a>
	);
}

function Contact() {
	return (
		<a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-primary hover:underline">
			{CONTACT_EMAIL}
		</a>
	);
}

export default function Legal({ seo }: InertiaProps<{ seo: SeoMeta }>) {
	const t = useTranslate();
	const { locale } = usePage().props;

	return (
		<>
			<Seo meta={seo} />
			<Page>
				<PageHeader title={t('legal.title')} meta={t('legal.updated')} />

				<div className="max-w-3xl space-y-8 text-sm leading-relaxed">
					{locale !== defaultLocale && <p className="text-muted-foreground">{t('legal.translation')}</p>}

					<Section title={t('legal.publisher.title')}>
						<p>{t('legal.publisher.text')}</p>
						<p>
							<RichText id="legal.publisher.contact" values={{ contact: () => <Contact /> }} />
						</p>
					</Section>

					<Section title={t('legal.hosting.title')}>
						<p>{t('legal.hosting.host')}</p>
						<p>{t('legal.hosting.europe')}</p>
					</Section>

					<Section title={t('legal.property.title')}>
						<p>{t('legal.property.site')}</p>
						<p>{t('legal.property.yours')}</p>
					</Section>

					<Section id="conditions" title={t('legal.terms.title')}>
						<p>{t('legal.terms.text')}</p>

						<Subsection title={t('legal.terms.service_title')}>
							<p>{t('legal.terms.service')}</p>
						</Subsection>

						<Subsection title={t('legal.account_title')}>
							<p>{t('legal.terms.account')}</p>
						</Subsection>

						<Subsection title={t('legal.terms.use_title')}>
							<p>{t('legal.terms.use')}</p>
							<ul className="list-disc space-y-1.5 pl-5">
								<li>{t('legal.terms.use_data')}</li>
								<li>{t('legal.terms.use_abuse')}</li>
								<li>{t('legal.terms.use_illegal')}</li>
							</ul>
							<p>{t('legal.terms.use_cooking')}</p>
						</Subsection>

						<Subsection title={t('legal.terms.food_title')}>
							<p>{t('legal.terms.food')}</p>
						</Subsection>

						<Subsection title={t('legal.terms.receipts_title')}>
							<p>{t('legal.terms.receipts')}</p>
						</Subsection>

						<Subsection title={t('legal.terms.liability_title')}>
							<p>{t('legal.terms.liability')}</p>
						</Subsection>

						<Subsection title={t('legal.terms.suspension_title')}>
							<p>{t('legal.terms.suspension')}</p>
						</Subsection>

						<Subsection title={t('legal.terms.changes_title')}>
							<p>{t('legal.terms.changes')}</p>
						</Subsection>
					</Section>

					<Section id="confidentialite" title={t('legal.privacy.title')}>
						<p>{t('legal.privacy.text')}</p>

						<Subsection title={t('legal.account_title')}>
							<p>{t('legal.privacy.account')}</p>
						</Subsection>

						<Subsection title={t('legal.privacy.deletion_title')}>
							<p>{t('legal.privacy.deletion')}</p>
						</Subsection>

						<Subsection title={t('legal.privacy.content_title')}>
							<p>{t('legal.privacy.content')}</p>
						</Subsection>

						<Subsection title={t('legal.privacy.cooking_title')}>
							<p>{t('legal.privacy.cooking')}</p>
						</Subsection>

						<Subsection title={t('legal.privacy.google_title')}>
							<p>
								<RichText
									id="legal.privacy.google"
									values={{
										policy: (chunks) => (
											<ExternalLink href="https://policies.google.com/privacy">{chunks}</ExternalLink>
										),
									}}
								/>
							</p>
						</Subsection>

						<Subsection title={t('legal.privacy.assistants_title')}>
							<p>{t('legal.privacy.assistants')}</p>
						</Subsection>

						<Subsection title={t('legal.privacy.receipts_title')}>
							<p>{t('legal.privacy.receipts')}</p>
						</Subsection>

						<Subsection title={t('legal.privacy.mails_title')}>
							<p>{t('legal.privacy.mails')}</p>
							<p>{t('legal.privacy.mails_memory')}</p>
							<p>{t('legal.privacy.mails_invited')}</p>
						</Subsection>

						<Subsection title={t('legal.privacy.push_title')}>
							<p>{t('legal.privacy.push')}</p>
						</Subsection>

						<Subsection title={t('legal.privacy.security_title')}>
							<p>{t('legal.privacy.sessions')}</p>
							<p>{t('legal.privacy.security')}</p>
						</Subsection>

						<Subsection title={t('legal.privacy.audience_title')}>
							<p>
								<RichText
									id="legal.privacy.audience"
									values={{ umami: (chunks) => <ExternalLink href="https://umami.is">{chunks}</ExternalLink> }}
								/>
							</p>
						</Subsection>

						<Subsection title={t('legal.privacy.cookies_title')}>
							<p>{t('legal.privacy.cookies')}</p>
							<ul className="list-disc space-y-1.5 pl-5">
								<li>
									<RichText id="legal.privacy.cookie_session" values={{ name: (chunks) => <code>{chunks}</code> }} />
								</li>
								<li>
									<RichText id="legal.privacy.cookie_csrf" values={{ name: (chunks) => <code>{chunks}</code> }} />
								</li>
								<li>
									<RichText id="legal.privacy.cookie_google" values={{ name: (chunks) => <code>{chunks}</code> }} />
								</li>
								<li>
									<RichText id="legal.privacy.cookie_household" values={{ name: (chunks) => <code>{chunks}</code> }} />
								</li>
								<li>
									<RichText id="legal.privacy.cookie_welcome" values={{ name: (chunks) => <code>{chunks}</code> }} />
								</li>
								<li>
									<RichText id="legal.privacy.cookie_locale" values={{ name: (chunks) => <code>{chunks}</code> }} />
								</li>
								<li>
									<RichText id="legal.privacy.cookie_oauth" values={{ name: (chunks) => <code>{chunks}</code> }} />
								</li>
							</ul>
						</Subsection>

						<Subsection title={t('legal.retention.title')}>
							<ul className="list-disc space-y-1.5 pl-5">
								<li>{t('legal.retention.account')}</li>
								<li>{t('legal.retention.content')}</li>
								<li>{t('legal.retention.links')}</li>
								<li>{t('legal.retention.cooking')}</li>
								<li>{t('legal.retention.sessions')}</li>
								<li>{t('legal.retention.devices')}</li>
								<li>{t('legal.retention.reminders')}</li>
								<li>{t('legal.retention.notifications')}</li>
								<li>{t('legal.retention.assistants')}</li>
							</ul>
						</Subsection>

						<Subsection title={t('legal.rights.title')}>
							<p>
								<RichText
									id="legal.rights.text"
									values={{
										account: (chunks) => (
											<Link route="account.show" className="font-medium text-primary hover:underline">
												{chunks}
											</Link>
										),
										contact: () => <Contact />,
									}}
								/>
							</p>
							<p>
								<RichText
									id="legal.rights.complaint"
									values={{ cnil: (chunks) => <ExternalLink href="https://www.cnil.fr">{chunks}</ExternalLink> }}
								/>
							</p>
						</Subsection>
					</Section>
				</div>
			</Page>
		</>
	);
}
