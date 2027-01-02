import { CheckIcon } from 'lucide-react';
import { type ReactNode } from 'react';
import { RichText } from '~/components/rich_text';

export function WelcomeText({ id }: { id: string }) {
	return (
		<RichText
			id={id}
			values={{
				mark: (chunks) => (
					<mark className="-mx-[0.1em] box-decoration-clone px-[0.1em] font-semibold highlight">{chunks}</mark>
				),
			}}
		/>
	);
}

export function WelcomeDone({ children }: { children: ReactNode }) {
	return (
		<output className="flex items-center gap-2 text-base font-bold text-sage-foreground">
			<CheckIcon aria-hidden className="size-5" />
			{children}
		</output>
	);
}

interface WelcomeStepProps {
	title: string;
	/**
	 * Identifiers of texts, whose important words are between `mark` tags.
	 */
	lead?: string;
	tips?: string[];
	titleAction?: ReactNode;
	intro?: ReactNode;
	scene?: ReactNode;
	children?: ReactNode;
}

export function WelcomeStep({ title, lead, tips = [], titleAction, intro, scene, children }: WelcomeStepProps) {
	return (
		<div
			data-scene={scene ? '' : undefined}
			className="grid flex-1 grid-cols-1 content-center gap-6 md:items-center md:gap-20 md:data-scene:grid-cols-[minmax(0,1fr)_27rem]"
		>
			{scene && <div className="mx-auto w-full max-w-96 min-w-0 md:order-2 md:max-w-none">{scene}</div>}
			<div className="flex min-w-0 flex-col gap-4 md:gap-5">
				{intro}
				<div className="flex items-center gap-2">
					<h1 tabIndex={-1} className="text-3xl leading-tight outline-none md:text-5xl md:leading-none">
						{title}
					</h1>
					{titleAction}
				</div>
				{lead && (
					<p className="text-lg text-pretty md:text-xl">
						<WelcomeText id={lead} />
					</p>
				)}
				{tips.length > 0 && (
					<ul className="grid gap-2 text-base text-muted-foreground max-md:order-last">
						{tips.map((tip) => (
							<li key={tip} className="flex gap-2.5 text-pretty max-md:nth-[n+3]:hidden">
								<CheckIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-sage-foreground" />
								<span>
									<WelcomeText id={tip} />
								</span>
							</li>
						))}
					</ul>
				)}
				{children}
			</div>
		</div>
	);
}
