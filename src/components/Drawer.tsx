import { X } from 'lucide-react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { IconButton } from './ui/Button'

type Props = {
  title: string
  onClose: () => void
  /** Extra buttons beside the close button. */
  tools?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

/** A native dialog: it traps focus, closes with Escape and gives focus back. */
export function Drawer({ title, onClose, tools, footer, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClose={() => {
        // Browsers may close a dialog on repeated Escape without asking first.
        if (dialog.current?.open) return
        dialog.current?.showModal()
        onClose()
      }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-none animate-drawer border-line bg-canvas text-ink backdrop:bg-black/55 sm:w-[30rem] sm:border-l"
    >
      <div className="flex h-full flex-col">
        <header className="flex h-18 shrink-0 items-center gap-1 border-b border-line pr-3 pl-6">
          <h2 className="mr-auto truncate text-lg font-semibold tracking-tight">{title}</h2>
          {tools}
          <IconButton label="Close" onClick={onClose}><X size={19} aria-hidden="true" /></IconButton>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6">{children}</div>
        {footer && <footer className="flex shrink-0 flex-wrap items-center gap-2 border-t border-line px-6 py-4">{footer}</footer>}
      </div>
    </dialog>
  )
}
