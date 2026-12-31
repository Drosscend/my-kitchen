import * as React from "react"
import * as ToastPrimitive from "@ui-sdk/react/toast"
import { cn } from "cn"

import { CircleCheckIcon, OctagonXIcon } from "lucide-react"
import { useTranslate } from "~/lib/translate"

const toast = ToastPrimitive.toast

function Toast({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.Toast>) {
  return (
    <ToastPrimitive.Toast
      className={cn(
        "group/toast pointer-events-auto absolute inset-x-0 top-0 z-[calc(100-var(--toast-index))] rounded-lg border bg-popover text-popover-foreground shadow-[0_4px_12px_rgb(0_0_0/0.1)] outline-none select-none focus-visible:ring-2 focus-visible:ring-black/20",
        "h-(--toast-front-height) translate-x-(--toast-swipe-x,0px) translate-y-[calc(var(--toast-swipe-y,0px)+var(--toast-index)*0.875rem)] scale-[calc(1-var(--toast-index)*0.05)] transition-[translate,scale,opacity,height] duration-400 data-swiping:transition-none motion-reduce:transition-opacity",
        "data-expanded:h-(--toast-height) data-expanded:translate-y-[calc(var(--toast-swipe-y,0px)+var(--toast-offset)+var(--toast-index)*0.875rem)] data-expanded:scale-100",
        "data-starting-style:-translate-y-full data-starting-style:opacity-0 data-ending-style:translate-y-[calc(var(--toast-swipe-y,0px)-100%)] data-ending-style:opacity-0",
        "data-[tone=success]:border-sage data-[tone=success]:bg-note-ok data-[tone=error]:border-destructive data-[tone=error]:bg-note-expired",
        "after:absolute after:inset-x-0 after:bottom-full after:h-[calc(0.875rem+1px)]",
        className
      )}
      {...props}
    />
  )
}

function ToastIcon({ type }: { type: string | undefined }) {
  if (type === "success") {
    return <CircleCheckIcon aria-hidden="true" className="text-sage-foreground -ml-1 mr-1.25 size-4 shrink-0" />
  }

  if (type === "error") {
    return <OctagonXIcon aria-hidden="true" className="text-destructive -ml-1 mr-1.25 size-4 shrink-0" />
  }

  return null
}

function Toaster() {
  const t = useTranslate()

  return (
    <ToastPrimitive.ToastRegion
      side="top"
      align="center"
      pendingAnnouncement={t('common.loading')}
      className="pointer-events-none fixed inset-x-4 top-4 bottom-auto mx-auto h-(--toast-front-height) translate-none overflow-visible outline-none data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*0.875rem)] min-[601px]:top-6 min-[601px]:w-89"
    >
      {({ type }) => (
        <Toast data-tone={type}>
          <div className="flex h-full items-center gap-1.5 overflow-hidden p-4 text-sm leading-normal transition-opacity duration-400 group-not-data-front/toast:opacity-0 group-data-expanded/toast:opacity-100">
            <ToastIcon type={type} />
            <ToastPrimitive.ToastTitle className="min-w-0 flex-1 font-medium wrap-anywhere" />
            <ToastPrimitive.ToastAction className="h-6 shrink-0 cursor-pointer rounded-[4px] bg-popover-foreground px-2 text-xs font-medium text-popover outline-none focus-visible:ring-2 focus-visible:ring-black/40" />
          </div>
        </Toast>
      )}
    </ToastPrimitive.ToastRegion>
  )
}

export { Toaster, toast }
