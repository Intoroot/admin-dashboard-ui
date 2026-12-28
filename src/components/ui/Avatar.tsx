import { initials } from '../../lib/format'

export const Avatar = ({ name, className = 'size-9 text-xs' }: { name: string; className?: string }) => (
  <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-hover font-medium text-ink-soft ${className}`}>
    {initials(name)}
  </span>
)
