import { useRouter } from '@adonisjs/inertia/react';
import { LogOutIcon } from 'lucide-react';
import { type ComponentProps } from 'react';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';
import { dropSubscription } from '~/lib/use_push_subscription';

/**
 * The browser keeps its subscription after the session, and would hand it to whoever signs in there next.
 */
export function SignOutButton(props: Pick<ComponentProps<typeof Button>, 'size' | 'className'>) {
	const t = useTranslate();
	const router = useRouter();

	async function signOut() {
		await dropSubscription();
		router.visit({ route: 'session.destroy' });
	}

	return (
		<Button variant="outline" onClick={signOut} {...props}>
			<LogOutIcon data-icon="inline-start" />
			{t('common.sign_out')}
		</Button>
	);
}
