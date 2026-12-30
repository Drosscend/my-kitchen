import { usePage } from '@inertiajs/react';
import { Stamp } from '~/components/stamp';
import { type Batch } from '~/lib/catalog';
import { expiryLabel } from '~/lib/expiry';
import { useTranslate } from '~/lib/translate';

function tone({ expiryStatus, expiresOn }: Pick<Batch, 'expiryStatus' | 'expiresOn'>) {
	if (expiresOn === null) {
		return 'none';
	}

	return expiryStatus === 'none' ? 'ok' : expiryStatus;
}

type ExpiryStampProps = Pick<Batch, 'expiryStatus' | 'expiresOn' | 'daysLeft'> & {
	className?: string;
};

export function ExpiryStamp({ className, ...expiry }: ExpiryStampProps) {
	const t = useTranslate();
	const { locale } = usePage().props;

	return (
		<Stamp tone={tone(expiry)} className={className}>
			{expiryLabel(expiry, t, locale)}
		</Stamp>
	);
}
