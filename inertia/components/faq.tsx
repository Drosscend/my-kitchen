import { ChevronDownIcon } from 'lucide-react';
import { JsonLd } from '~/components/seo';
import { useTranslate } from '~/lib/translate';

const QUESTIONS = [
	'free',
	'install',
	'receipts',
	'shop_prices',
	'assistants',
	'actions',
	'dates',
	'alerts',
	'guests',
	'family',
	'leaving',
	'data',
];

export function Faq() {
	const t = useTranslate();
	const questions = QUESTIONS.map((id) => ({ question: t(`faq.${id}.question`), answer: t(`faq.${id}.answer`) }));

	return (
		<section className="page-width grid gap-10 py-16 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
			<JsonLd
				data={{
					'@context': 'https://schema.org',
					'@type': 'FAQPage',
					'mainEntity': questions.map(({ question, answer }) => ({
						'@type': 'Question',
						'name': question,
						'acceptedAnswer': { '@type': 'Answer', 'text': answer },
					})),
				}}
			/>
			<h2 className="text-4xl sm:text-5xl">{t('faq.title')}</h2>
			<div className="divide-y border-y">
				{questions.map(({ question, answer }) => (
					<details key={question} className="group">
						<summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
							{question}
							<ChevronDownIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
						</summary>
						<p className="max-w-2xl pb-5 text-muted-foreground">{answer}</p>
					</details>
				))}
			</div>
		</section>
	);
}
