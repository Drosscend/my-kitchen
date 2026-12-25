import { CheckIcon, CopyIcon } from 'lucide-react';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { Button } from '~/components/ui/button';
import { toast } from '~/components/ui/toast';
import { useTranslate } from '~/lib/translate';

interface CopyButtonProps extends Omit<ComponentProps<typeof Button>, 'onClick' | 'children'> {
	text: () => string | Promise<string>;
	onCopy?: () => void;
	label: string;
	children?: ReactNode;
}

export function CopyButton({ text, onCopy, label, children, variant = 'outline', ...props }: CopyButtonProps) {
	const t = useTranslate();
	const [isCopied, setCopied] = useState(false);
	const shownLabel = isCopied ? t('common.copied') : label;

	async function copy() {
		try {
			// Safari only writes to the clipboard within the click: the text, which may still be loading, goes in as a
			// promise.
			const blob = Promise.resolve(text()).then((value) => new Blob([value], { type: 'text/plain' }));
			await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
			setCopied(true);
			onCopy?.();
			setTimeout(() => setCopied(false), 2000);
		} catch {
			toast.error(t('common.copy_failed'));
		}
	}

	return (
		<Button variant={variant} onClick={copy} aria-label={shownLabel} {...props}>
			{isCopied ? (
				<CheckIcon data-icon="inline-start" className="text-primary" />
			) : (
				<CopyIcon data-icon="inline-start" />
			)}
			{children ?? shownLabel}
		</Button>
	);
}
