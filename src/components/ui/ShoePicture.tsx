import { ImagePlus } from 'lucide-react'

/** Shows the shoe's photo, or a placeholder until there is one. Leave out the text where it is too small to read. */
export function ShoePicture({ photo, text, className = '' }: { photo?: string; text?: string; className?: string }) {
  if (photo) return <img src={photo} alt="" className={`block shrink-0 rounded-xl bg-raised object-cover ${className}`} />
  return (
    <span className={`flex shrink-0 flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-line-strong bg-raised p-2 text-center text-sm text-ink-mute ${className}`}>
      <ImagePlus size={text ? 24 : 17} strokeWidth={1.6} aria-hidden="true" />
      {text && <span className="max-w-36 leading-snug text-balance">{text}</span>}
    </span>
  )
}
