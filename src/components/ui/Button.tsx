import type { ButtonHTMLAttributes } from 'react'

const variants = {
  solid: 'bg-solid text-on-solid hover:bg-solid-hover',
  outline: 'border border-line-strong text-ink hover:bg-hover',
  danger: 'text-danger hover:bg-hover',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }

export const Button = ({ variant = 'solid', className = '', type = 'button', ...rest }: Props) => (
  <button
    type={type}
    className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 font-medium whitespace-nowrap transition-[background-color,scale] duration-150 active:scale-[0.985] ${variants[variant]} ${className}`}
    {...rest}
  />
)

/** A square button for one icon. The label is read by screen readers. */
export const IconButton = ({ label, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className={`grid size-11 shrink-0 place-items-center rounded-xl text-ink-mute transition-colors enabled:hover:bg-hover enabled:hover:text-ink disabled:opacity-35 ${className}`}
    {...rest}
  />
)
