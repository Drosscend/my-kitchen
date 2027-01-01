import { ShareIcon } from 'lucide-react';
import { type ComponentProps } from 'react';
import { Button } from '~/components/ui/button';
import { toast } from '~/components/ui/toast';
import { useTranslate } from '~/lib/translate';

interface ShareButtonProps extends Omit<ComponentProps<typeof Button>, 'onClick' | 'children'> {
	data: ShareData;
}

export function ShareButton({ data, variant = 'outline', ...props }: ShareButtonProps) {
	const t = useTranslate();

	if (!('share' in navigator)) {
		return null;
	}

	async function share() {
		try {
			await navigator.share(data);
		} catch (error) {
			const isCancelled = error instanceof DOMException && error.name === 'AbortError';

			if (!isCancelled) {
				toast.error(t('common.share_failed'));
			}
		}
	}

	return (
		<Button variant={variant} onClick={share} {...props}>
			<ShareIcon data-icon="inline-start" />
			{t('common.share')}
		</Button>
	);
}
