import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Search } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { pageSize as defaultPageSize } from '../config'
import { Button, IconButton } from './ui/Button'

export type Column<Row> = {
  label: string
  cell: (row: Row) => ReactNode
  /** Leave out to turn off sorting for this column. */
  sort?: (row: Row) => string | number
  /** For example "max-md:hidden" for a column that phones can skip. */
  className?: string
}

export type DetailProps = { onClose: () => void; tools: ReactNode }

type Props<Row> = {
  title: string
  summary: string
  /** Lowercase plural, used in messages: "No orders match". */
  noun: string
  rows: Row[]
  /** The first column opens the row. */
  columns?: Column<Row>[]
  /** Shows a grid of cards in place of the table. */
  card?: (row: Row) => ReactNode
  pageSize?: number
  tabs: { value: string; label: string }[]
  tabOf: (row: Row) => string
  searchText: (row: Row) => string
  action?: ReactNode
  /** What opens when a row is chosen, usually a Drawer. */
  detail: (row: Row, props: DetailProps) => ReactNode
}

/** The page every section shares: tabs, search, sorting, pages and a detail view. */
export function ListScreen<Row extends { id: string }>({ title, summary, noun, rows, columns = [], card, pageSize = defaultPageSize, tabs, tabOf, searchText, action, detail }: Props<Row>) {
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ column: number; down: boolean } | null>(null)
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState<{ id: string; index: number } | null>(null)
  const search = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || (event.target as Element).closest('input, textarea, select, dialog')) return
      event.preventDefault()
      search.current?.focus()
    }
    addEventListener('keydown', focusSearch)
    return () => removeEventListener('keydown', focusSearch)
  }, [])

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = rows.filter((row) => words.every((word) => searchText(row).toLowerCase().includes(word)))
  const visible = found.filter((row) => tab === 'all' || tabOf(row) === tab)
  const value = sort && columns[sort.column].sort
  if (sort && value) {
    visible.sort((a, b) => {
      const [x, y] = [value(a), value(b)]
      const order = typeof x === 'string' ? x.localeCompare(String(y)) : x - Number(y)
      return sort.down ? -order : order
    })
  }

  const lastPage = Math.max(0, Math.ceil(visible.length / pageSize) - 1)
  const current = Math.min(page, lastPage)
  const start = current * pageSize
  const shown = visible.slice(start, start + pageSize)

  function sortBy(column: number) {
    setSort(sort?.column === column ? { column, down: !sort.down } : { column, down: false })
    setPage(0)
  }

  // A row can leave the list while it is open, for example when an order ships
  // in the "To ship" tab. The row that took its place is then the next one.
  const openRow = open && rows.find((row) => row.id === open.id)
  const position = open ? visible.findIndex((row) => row.id === open.id) : -1
  const nextIndex = position < 0 ? (open?.index ?? 0) : position + 1
  const previousIndex = (position < 0 ? (open?.index ?? 0) : position) - 1
  const step = (index: number) => {
    setOpen({ id: visible[index].id, index })
    setPage(Math.floor(index / pageSize))
  }
  const tools = (
    <>
      <IconButton label="Previous" disabled={!visible[previousIndex]} onClick={() => step(previousIndex)}><ChevronUp size={19} aria-hidden="true" /></IconButton>
      <IconButton label="Next" disabled={!visible[nextIndex]} onClick={() => step(nextIndex)}><ChevronDown size={19} aria-hidden="true" /></IconButton>
    </>
  )

  // The button covers its whole row or card, so a click anywhere opens it.
  const openButton = (row: Row, index: number, content: ReactNode) => (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => setOpen({ id: row.id, index: start + index })}
      className="block w-full text-left after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent-text"
    >
      {content}
    </button>
  )

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.03em]">{title}</h1>
          <p className="mt-2 text-ink-soft">{summary}</p>
        </div>
        {action}
      </div>

      <div className="mt-8 flex flex-wrap-reverse items-center gap-x-6 gap-y-3 border-b border-line">
        <div role="group" aria-label={`Filter ${noun}`} className="-mx-5 flex max-w-[100vw] grow overflow-x-auto px-3 [scrollbar-width:none] sm:mx-0 sm:-ml-2 sm:px-0">
          {[{ value: 'all', label: 'All' }, ...tabs].map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={tab === item.value}
              onClick={() => {
                setTab(item.value)
                setPage(0)
              }}
              className="relative h-12 px-2 whitespace-nowrap text-ink-mute transition-colors hover:text-ink aria-pressed:text-ink aria-pressed:after:absolute aria-pressed:after:inset-x-2 aria-pressed:after:bottom-0 aria-pressed:after:h-0.5 aria-pressed:after:rounded-full aria-pressed:after:bg-accent-text focus-visible:-outline-offset-2 sm:mr-2"
            >
              {item.label}{' '}
              <span className="ml-0.5 text-sm tabular-nums text-ink-mute">
                {item.value === 'all' ? found.length : found.filter((row) => tabOf(row) === item.value).length}
              </span>
            </button>
          ))}
        </div>
        <label className="relative w-full md:mb-2 md:w-56 xl:w-64">
          <span className="sr-only">Search {noun}</span>
          <Search size={17} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-mute" />
          <input
            ref={search}
            type="search"
            value={query}
            placeholder={`Search ${noun}`}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(0)
            }}
            className="field h-10! pl-10!"
          />
        </label>
      </div>

      {shown.length > 0 && card && (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((row, index) => <li key={row.id} className="group relative">{openButton(row, index, card(row))}</li>)}
        </ul>
      )}

      {shown.length > 0 && !card && (
        <table className="w-full text-left">
          <caption className="sr-only">{title}</caption>
          <thead className="max-md:sr-only">
            <tr className="border-b border-line text-sm text-ink-mute">
              {columns.map((column, index) => {
                const Arrow = sort?.down ? ArrowDown : ArrowUp
                const sorted = sort?.column === index
                return (
                  <th key={column.label} scope="col" aria-sort={sorted ? (sort.down ? 'descending' : 'ascending') : undefined} className={`h-11 pr-4 font-normal last:pr-0 ${column.className ?? ''}`}>
                    {column.sort ? (
                      <button type="button" onClick={() => sortBy(index)} className="inline-flex h-9 items-center gap-1.5 rounded-lg transition-colors hover:text-ink">
                        {column.label}
                        {sorted && <Arrow size={14} aria-hidden="true" />}
                      </button>
                    ) : column.label}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, rowIndex) => (
              <tr key={row.id} className="relative border-b border-line transition-colors hover:bg-hover">
                {columns.map((column, index) => (
                  <td key={column.label} className={`h-16 py-3 pr-4 last:pr-0 ${column.className ?? ''}`}>
                    {index ? column.cell(row) : openButton(row, rowIndex, column.cell(row))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!shown.length && (
        <div className="py-20 text-center">
          <p className="text-lg font-medium">{query ? `No ${noun} match “${query}”` : `No ${noun} here`}</p>
          <p className="mt-1.5 text-ink-soft">{query ? 'Check the spelling, or try fewer words.' : 'They show up here when their status changes.'}</p>
          <Button variant="outline" className="mt-5" onClick={() => { setQuery(''); setTab('all') }}>Show all {noun}</Button>
        </div>
      )}

      {lastPage > 0 && (
        <nav aria-label="Pages" className="mt-3 flex items-center justify-end gap-1 text-sm text-ink-mute">
          <span className="mr-2 tabular-nums">{start + 1} to {start + shown.length} of {visible.length}</span>
          <IconButton label="Previous page" disabled={!current} onClick={() => setPage(current - 1)}><ChevronLeft size={19} aria-hidden="true" /></IconButton>
          <IconButton label="Next page" disabled={current === lastPage} onClick={() => setPage(current + 1)}><ChevronRight size={19} aria-hidden="true" /></IconButton>
        </nav>
      )}

      {openRow && detail(openRow, { onClose: () => setOpen(null), tools })}
    </>
  )
}
