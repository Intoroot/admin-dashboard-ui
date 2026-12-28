import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

type Message = { text: string; undo?: () => void }

const ToastContext = createContext<(text: string, undo?: () => void) => void>(() => {})

/** Shows a short message, with an optional way to undo what just happened. */
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null)
  const show = useCallback((text: string, undo?: () => void) => setMessage({ text, undo }), [])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), message.undo ? 8000 : 4000)
    return () => clearTimeout(timer)
  }, [message])

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-30 flex justify-center lg:bottom-6">
        {message && (
          <div className="pointer-events-auto flex min-h-12 animate-rise items-center gap-2 rounded-xl bg-solid py-1 pr-2 pl-4 text-on-solid shadow-lg">
            <span className="pr-2">{message.text}</span>
            {message.undo && (
              <button
                type="button"
                onClick={() => {
                  message.undo?.()
                  setMessage(null)
                }}
                className="h-10 rounded-lg px-3 font-medium underline underline-offset-4"
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext>
  )
}
