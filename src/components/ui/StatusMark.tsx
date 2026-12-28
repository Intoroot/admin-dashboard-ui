/** Shape and text carry the meaning, so status never depends on color alone. */
export type Status = {
  label: string
  mark: 'empty' | 'half' | 'full' | 'stopped'
  tone: 'plain' | 'accent' | 'good' | 'danger'
}

const tones = { plain: 'text-ink-mute', accent: 'text-accent-text', good: 'text-good', danger: 'text-danger' }

export function StatusMark({ status: { label, mark, tone } }: { status: Status }) {
  return (
    <span className="inline-flex items-center align-middle gap-2 whitespace-nowrap">
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${tones[tone]}`}>
        <circle cx="8" cy="8" r="6.2" fill={mark === 'full' ? 'currentColor' : 'none'} />
        {mark === 'half' && <path d="M8 4.600a3.400 3.400 0 0 1 0 6.800Z" fill="currentColor" stroke="none" />}
        {mark === 'full' && <path d="m5.400 8.200 1.800 1.800 3.400-3.700" stroke="var(--canvas)" />}
        {mark === 'stopped' && <path d="m5.900 5.900 4.200 4.200m0-4.200-4.200 4.200" />}
      </svg>
      {label}
    </span>
  )
}
