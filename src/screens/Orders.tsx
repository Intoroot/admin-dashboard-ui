import { useState } from 'react'
import { Drawer } from '../components/Drawer'
import { ListScreen, type Column, type DetailProps } from '../components/ListScreen'
import { OrderItems } from '../components/OrderItems'
import { Button } from '../components/ui/Button'
import { ShoePicture } from '../components/ui/ShoePicture'
import { StatusMark } from '../components/ui/StatusMark'
import { orderStatus, orderTotal, type Order, type OrderStatus } from '../data/orders'
import { money, when } from '../lib/format'

type Props = { orders: Order[]; onChange: (order: Order) => void }

const itemCount = (order: Order) => order.items.reduce((sum, item) => sum + item.quantity, 0)
const itemText = (order: Order) => {
  const more = itemCount(order) - 1
  return `${order.items[0].name}, size ${order.items[0].size}${more ? ` + ${more} more` : ''}`
}

const columns: Column<Order>[] = [
  {
    label: 'Order',
    sort: (order) => Number(order.id),
    cell: (order) => (
      <span className="flex items-center gap-3.5">
        <ShoePicture photo={order.items[0].photo} className="h-11 w-14 rounded-lg!" />
        <span className="tabular-nums max-md:hidden">#{order.id}</span>
        <span className="md:hidden">
          <span className="block font-medium">{order.customer.name}</span>
          <span className="mt-0.5 block text-sm text-ink-mute">#{order.id} · {when(order.dates.open)}</span>
        </span>
      </span>
    ),
  },
  { label: 'Customer', sort: (order) => order.customer.name, cell: (order) => <span className="font-medium">{order.customer.name}</span>, className: 'max-md:hidden' },
  { label: 'Shoes', cell: (order) => <span className="text-ink-soft">{itemText(order)}</span>, className: 'max-xl:hidden' },
  { label: 'Placed', sort: (order) => order.dates.open.getTime(), cell: (order) => <span className="block text-ink-soft first-letter:uppercase">{when(order.dates.open)}</span>, className: 'max-md:hidden' },
  { label: 'Status', sort: (order) => Object.keys(orderStatus).indexOf(order.status), cell: (order) => <StatusMark status={orderStatus[order.status]} />, className: 'max-md:hidden' },
  {
    label: 'Total',
    sort: orderTotal,
    className: 'text-right',
    cell: (order) => (
      <>
        <span className="tabular-nums">{money(orderTotal(order))}</span>
        <span className="mt-0.5 flex justify-end text-sm text-ink-soft md:hidden"><StatusMark status={orderStatus[order.status]} /></span>
      </>
    ),
  },
]

export function Orders({ orders, onChange }: Props) {
  const waiting = orders.filter((order) => order.status === 'open')
  const oldest = waiting.reduce<Date | null>((first, order) => (!first || order.dates.open < first ? order.dates.open : first), null)

  return (
    <ListScreen
      title="Orders"
      noun="orders"
      summary={oldest ? `${waiting.length} to ship. The oldest was placed ${when(oldest)}.` : 'Everything has shipped.'}
      rows={orders}
      columns={columns}
      tabs={Object.entries(orderStatus).map(([value, { label }]) => ({ value, label }))}
      tabOf={(order) => order.status}
      searchText={(order) => `#${order.id} ${order.customer.name} ${order.customer.email} ${order.items.map((item) => item.name).join(' ')}`}
      detail={(order, props) => <OrderDetail key={order.id} order={order} onChange={onChange} {...props} />}
    />
  )
}

const nextStep: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  open: { status: 'shipped', label: 'Mark as shipped' },
  shipped: { status: 'delivered', label: 'Mark as delivered' },
}
const stepBack: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  shipped: { status: 'open', label: 'Not shipped yet' },
  delivered: { status: 'shipped', label: 'Not delivered yet' },
}

function OrderDetail({ order, onChange, onClose, tools }: { order: Order; onChange: Props['onChange'] } & DetailProps) {
  const [confirming, setConfirming] = useState(false)
  const next = nextStep[order.status]
  const back = stepBack[order.status]
  const steps: OrderStatus[] = order.status === 'refunded'
    ? ['open', ...(order.dates.shipped ? ['shipped' as const] : []), ...(order.dates.delivered ? ['delivered' as const] : []), 'refunded']
    : ['open', 'shipped', 'delivered']

  const moveTo = (status: OrderStatus) => {
    const dates = { ...order.dates }
    if (back?.status === status) delete dates[order.status]
    else dates[status] = new Date()
    onChange({ ...order, status, dates })
    setConfirming(false)
  }

  const footer = confirming ? (
    <>
      <p className="mb-2 w-full">Refund {money(orderTotal(order))} to {order.customer.name}? This can’t be undone.</p>
      <Button onClick={() => moveTo('refunded')}>Refund {money(orderTotal(order))}</Button>
      <Button variant="outline" autoFocus onClick={() => setConfirming(false)}>Keep order</Button>
    </>
  ) : order.status !== 'refunded' && (
    <>
      {/* The check stops a double click from skipping a step. */}
      {next && <Button onClick={(event) => event.detail < 2 && moveTo(next.status)}>{next.label}</Button>}
      {back && <Button variant="outline" onClick={() => moveTo(back.status)}>{back.label}</Button>}
      <Button variant="danger" className="ml-auto" onClick={() => setConfirming(true)}>Refund</Button>
    </>
  )

  return (
    <Drawer title={`Order #${order.id}`} onClose={onClose} tools={tools} footer={footer}>
      <p role="status" className="sr-only">{orderStatus[order.status].label}</p>
      <ol className={`grid gap-2 ${steps.length === 2 ? 'grid-cols-2' : steps.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
        {steps.map((step) => {
          const date = order.dates[step]
          return (
            <li key={step} className={`border-t-2 pt-3 text-sm ${step === 'refunded' ? 'border-danger' : date ? 'border-accent-text' : 'border-line-strong text-ink-mute'}`}>
              <span className="block font-medium">{step === 'open' ? 'Paid' : orderStatus[step].label}</span>
              <span className="block text-ink-mute first-letter:uppercase">{date ? when(date) : 'Not yet'}</span>
            </li>
          )
        })}
      </ol>

      <h3 className="mt-9 font-medium">{order.status === 'open' ? 'Shoes to pack' : 'Shoes'}</h3>
      <OrderItems items={order.items} />
      <dl className="grid grid-cols-[1fr_auto] gap-y-2 pt-3">
        <dt className="text-ink-soft">Shipping</dt>
        <dd className="text-right tabular-nums">{money(order.shipping)}</dd>
        <dt className="text-lg font-semibold">Total</dt>
        <dd className="text-right text-lg font-semibold tabular-nums">{money(orderTotal(order))}</dd>
      </dl>

      <h3 className="mt-9 font-medium">Ship to</h3>
      <address className="mt-2 leading-relaxed text-ink-soft not-italic">
        {[order.customer.name, ...order.customer.address].map((line) => <span key={line} className="block">{line}</span>)}
        <a href={`mailto:${order.customer.email}`} className="mt-2 inline-block text-accent-text underline-offset-4 hover:underline">{order.customer.email}</a>
      </address>
    </Drawer>
  )
}
