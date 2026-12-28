import { ChevronDown } from 'lucide-react'
import type { SelectHTMLAttributes } from 'react'

export const Select = ({ className = '', ...rest }: SelectHTMLAttributes<HTMLSelectElement>) => (
  <span className="relative block">
    <select className={`field appearance-none pr-10 disabled:opacity-60 ${className}`} {...rest} />
    <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-mute" />
  </span>
)
