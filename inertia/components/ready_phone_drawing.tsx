import { CheckIcon } from 'lucide-react';
import { DeviceDrawing } from '~/components/device_drawing';

export function ReadyPhoneDrawing() {
	return (
		<span className="relative inline-flex">
			<DeviceDrawing kind="phone" className="size-32" />
			<span className="absolute right-3 bottom-0 grid size-11 place-items-center rounded-full bg-sage-foreground text-card ring-3 ring-card">
				<CheckIcon aria-hidden strokeWidth={3} className="size-6" />
			</span>
		</span>
	);
}
