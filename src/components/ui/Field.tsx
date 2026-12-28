import { useId, type ReactNode } from 'react'

type Control = { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }

/** Label, control and message. Spread the given props on your input. */
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (control: Control) => ReactNode }) {
  const id = useId()
  const message = error || hint
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': message ? `${id}-message` : undefined })}
      {message && <p id={`${id}-message`} className={`mt-2 text-sm ${error ? 'text-danger' : 'text-ink-mute'}`}>{message}</p>}
    </div>
  )
}
