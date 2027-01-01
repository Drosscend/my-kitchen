import { cn } from 'cn';
import { type AvatarName } from '#core/domain/avatar';

export function Avatar({ name, className }: { name: AvatarName; className?: string }) {
	return <img src={`/avatars/${name}.svg`} alt="" className={cn('shrink-0 rounded-full', className)} />;
}
