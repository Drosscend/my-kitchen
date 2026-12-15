import { CheckIcon, CopyIcon } from 'lucide-react'
import { type ComponentProps, type ReactNode, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '~/components/ui/button'

interface CopyButtonProps extends Omit<ComponentProps<typeof Button>, 'onClick' | 'children'> {
  text: () => string | Promise<string>
  onCopy?: () => void
  label: string
  iconOnly?: boolean
  children?: ReactNode
}

const COPIED_LABEL = 'Copié !'

export function CopyButton({
  text,
  onCopy,
  label,
  iconOnly = false,
  children,
  variant = 'outline',
  ...props
}: CopyButtonProps) {
  const [isCopied, setCopied] = useState(false)
  const iconSlot = iconOnly ? undefined : 'inline-start'

  async function copy() {
    try {
      // Safari only writes to the clipboard within the click: the text,
      // which may still be loading, goes in as a promise.
      const blob = Promise.resolve(text()).then(
        (value) => new Blob([value], { type: 'text/plain' })
      )
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })])
      setCopied(true)
      onCopy?.()
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Impossible de copier')
    }
  }

  return (
    <Button
      variant={variant}
      onClick={copy}
      aria-label={isCopied ? COPIED_LABEL : label}
      {...props}
    >
      {isCopied ? (
        <CheckIcon data-icon={iconSlot} className="text-primary" />
      ) : (
        <CopyIcon data-icon={iconSlot} />
      )}
      {!iconOnly && (children ?? (isCopied ? COPIED_LABEL : label))}
    </Button>
  )
}
