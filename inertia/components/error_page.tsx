import { PublicLink } from '~/components/public_link';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';

interface ErrorPageProps {
	status: '404' | '500';
	title: string;
}

export function ErrorPage({ status, title }: ErrorPageProps) {
	const t = useTranslate();

	return (
		<main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center">
			<p className="text-8xl font-extrabold tracking-tight text-primary font-stretch-80% tabular-nums">{status}</p>
			<h1 className="mt-4 text-lg font-medium">{title}</h1>
			<Button className="mt-8" render={<PublicLink page="home" />}>
				{t('common.back_home')}
			</Button>
		</main>
	);
}
