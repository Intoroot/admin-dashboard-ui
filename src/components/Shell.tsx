import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { brand } from '../config'
import { Avatar } from './ui/Avatar'
import { Logo } from './ui/Logo'
import { ThemeToggle } from './ui/ThemeToggle'

export type NavItem = { id: string; name: string; icon: LucideIcon; count?: number }

type Props = { items: NavItem[]; active: string; person: { name: string; role: string }; children: ReactNode }

const Brand = () => (
  <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight"><Logo size={24} /> {brand}</span>
)

/** Sidebar on wide screens, tab bar at the bottom on small ones. */
export function Shell({ items, active, person, children }: Props) {
  return (
    <div className="min-h-dvh lg:pl-60">
      <header className="flex h-16 items-center justify-between border-b border-line pr-2 pl-5 lg:hidden">
        <Brand />
        <ThemeToggle />
      </header>

      <aside className="fixed inset-y-0 left-0 z-20 flex max-lg:contents lg:w-60 lg:flex-col lg:border-r lg:border-line lg:p-3">
        <div className="flex h-15 items-center px-3 max-lg:hidden"><Brand /></div>
        <nav
          aria-label="Main"
          className="z-20 flex max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:border-t max-lg:border-line max-lg:bg-canvas max-lg:px-2 max-lg:pb-[env(safe-area-inset-bottom)] lg:mt-3 lg:flex-col lg:gap-1"
        >
          {items.map(({ id, name, icon: Icon, count }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={id === active ? 'page' : undefined}
              className="group flex flex-1 items-center gap-3 rounded-xl text-ink-mute transition-colors hover:text-ink aria-[current]:text-ink max-lg:h-16 max-lg:flex-col max-lg:justify-center max-lg:gap-1 max-lg:text-[13px] lg:h-11 lg:flex-none lg:px-3 lg:hover:bg-hover lg:aria-[current]:bg-hover"
            >
              <Icon size={19} aria-hidden="true" className="group-aria-[current]:text-accent-text" />
              {name}
              {count ? <span className="ml-auto text-sm tabular-nums text-ink-mute max-lg:hidden">{count}<span className="sr-only"> waiting</span></span> : null}
            </a>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-3 border-t border-line pt-3 pl-2 max-lg:hidden">
          <Avatar name={person.name} />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-sm font-medium">{person.name}</span>
            <span className="text-[13px] text-ink-mute">{person.role}</span>
          </span>
          <ThemeToggle />
        </div>
      </aside>

      <main id="main" className="mx-auto max-w-[76rem] px-5 pt-8 pb-28 sm:px-8 lg:px-10 lg:pt-10 lg:pb-12">{children}</main>
    </div>
  )
}
