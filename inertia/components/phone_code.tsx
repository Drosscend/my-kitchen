import { RefreshCwIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { QrCode } from '~/components/qr_code';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';
import { type PhoneCodeState } from '~/lib/use_phone_code';

function TimeLeft({ expiresAt, validitySeconds }: { expiresAt: number; validitySeconds: number }) {
	const t = useTranslate();
	const [now, setNow] = useState(Date.now);

	useEffect(() => {
		const interval = setInterval(() => setNow(Date.now()), 1000);

		return () => clearInterval(interval);
	}, []);

	const secondsLeft = Math.max(0, Math.ceil((expiresAt - now) / 1000));
	const minutes = Math.floor(secondsLeft / 60);
	const seconds = String(secondsLeft % 60);

	return (
		<div className="flex flex-col gap-2">
			<div aria-hidden className="h-2 overflow-hidden rounded-full bg-border">
				<div className="h-full rounded-full bg-sage" style={{ width: `${(secondsLeft / validitySeconds) * 100}%` }} />
			</div>
			<p role="timer" className="text-base font-semibold tabular-nums">
				{t('phone.time_left', { minutes, seconds: minutes > 0 ? seconds.padStart(2, '0') : seconds })}
			</p>
		</div>
	);
}

export function PhoneCode({
	state,
	onRenew,
}: {
	state: Exclude<PhoneCodeState, { status: 'used' }>;
	onRenew: () => void;
}) {
	const t = useTranslate();

	return (
		<>
			{state.status === 'loading' && <output className="py-24 text-base">{t('common.loading')}</output>}
			{state.status === 'shown' && (
				<>
					<QrCode url={state.code.url} />
					<TimeLeft expiresAt={state.code.expiresAt} validitySeconds={state.code.validitySeconds} />
				</>
			)}
			{(state.status === 'expired' || state.status === 'failed') && (
				<div role="alert" className="grid place-items-center *:[grid-area:1/1]">
					{state.status === 'expired' && (
						<div aria-hidden className="opacity-15 blur-xs">
							<QrCode url={state.code.url} />
						</div>
					)}
					<div className="relative flex flex-col items-center gap-4">
						<p className="text-xl font-extrabold">
							{t(state.status === 'expired' ? 'phone.expired' : 'phone.unavailable')}
						</p>
						<Button size="lg" onClick={onRenew}>
							<RefreshCwIcon data-icon="inline-start" />
							{t('phone.renew')}
						</Button>
					</div>
				</div>
			)}
		</>
	);
}
