import { Drawer } from '../components/Drawer'
import { ListScreen, type Column, type DetailProps } from '../components/ListScreen'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { ShoePicture } from '../components/ui/ShoePicture'
import { StatusMark } from '../components/ui/StatusMark'
import { useToast } from '../components/ui/Toast'
import { customerStatus, type Customer, type CustomerStatus } from '../data/customers'
import { orderStatus, orderTotal, type Order } from '../data/orders'
import { money, when } from '../lib/format'

type Props = {
  customers: Customer[]
  orders: Order[]
  onChange: (customer: Customer) => void
  /** Returns a function that puts the customer back. */
  onRemove: (id: string) => () => void
}

/** A customer with what they bought. Refunded orders don’t count as spent. */
type Row = Customer & { orders: Order[]; spent: number; status: CustomerStatus }

const orderCount = (row: Row) => `${row.orders.length} ${row.orders.length === 1 ? 'order' : 'orders'}`

const columns: Column<Row>[] = [
  {
    label: 'Name',
    sort: (row) => row.name,
    cell: (row) => (
      <span className="flex items-center gap-3">
        <Avatar name={row.name} />
        <span>
          <span className="block font-medium">{row.name}</span>
          <span className="block text-sm break-all text-ink-mute max-md:hidden">{row.email}</span>
          <span className="mt-0.5 block text-sm text-ink-soft md:hidden"><StatusMark status={customerStatus[row.status]} /></span>
        </span>
      </span>
    ),
  },
  { label: 'Country', sort: (row) => row.address.at(-1) ?? '', cell: (row) => <span className="text-ink-soft">{row.address.at(-1)}</span>, className: 'max-xl:hidden' },
  { label: 'Joined', sort: (row) => row.joined.getTime(), cell: (row) => <span className="block text-ink-soft first-letter:uppercase">{when(row.joined)}</span>, className: 'max-lg:hidden' },
  { label: 'Status', sort: (row) => customerStatus[row.status].label, cell: (row) => <StatusMark status={customerStatus[row.status]} />, className: 'max-md:hidden' },
  { label: 'Orders', sort: (row) => row.orders.length, cell: (row) => <span className="tabular-nums text-ink-soft">{row.orders.length}</span>, className: 'max-md:hidden' },
  {
    label: 'Spent',
    sort: (row) => row.spent,
    className: 'text-right',
    cell: (row) => (
      <>
        <span className="tabular-nums">{money(row.spent)}</span>
        <span className="mt-0.5 block text-sm text-ink-mute md:hidden">{orderCount(row)}</span>
      </>
    ),
  },
]

export function Customers({ customers, orders, onChange, onRemove }: Props) {
  const rows = customers.map((customer): Row => {
    const own = orders.filter((order) => order.customer.id === customer.id)
    return {
      ...customer,
      orders: own,
      spent: own.filter((order) => order.status !== 'refunded').reduce((sum, order) => sum + orderTotal(order), 0),
      status: customer.blocked ? 'blocked' : own.length > 1 ? 'returning' : 'new',
    }
  })
  const returning = rows.filter((row) => row.status === 'returning').length

  return (
    <ListScreen
      title="Customers"
      noun="customers"
      summary={`${customers.length} customers. ${returning} came back for another pair.`}
      rows={rows}
      columns={columns}
      tabs={Object.entries(customerStatus).map(([value, { label }]) => ({ value, label }))}
      tabOf={(row) => row.status}
      searchText={(row) => `${row.name} ${row.email} ${row.address.join(' ')}`}
      detail={(row, props) => (
        <CustomerDetail
          key={row.id}
          row={row}
          onBlock={(blocked) => onChange({ ...customers.find((customer) => customer.id === row.id)!, blocked })}
          onRemove={onRemove}
          {...props}
        />
      )}
    />
  )
}

function CustomerDetail({ row, onBlock, onRemove, onClose, tools }: { row: Row; onBlock: (blocked: boolean) => void; onRemove: Props['onRemove'] } & DetailProps) {
  const toast = useToast()

  function remove() {
    onClose()
    toast(`${row.name} deleted`, onRemove(row.id))
  }

  return (
    <Drawer
      title={row.name}
      onClose={onClose}
      tools={tools}
      footer={
        <>
          <Button variant="outline" onClick={() => onBlock(!row.blocked)}>{row.blocked ? 'Unblock' : 'Block orders'}</Button>
          <Button variant="danger" className="ml-auto" onClick={remove}>Delete customer</Button>
        </>
      }
    >
      <div className="flex items-center gap-4">
        <Avatar name={row.name} className="size-14 text-base" />
        <div>
          <p role="status"><StatusMark status={customerStatus[row.status]} /></p>
          <a href={`mailto:${row.email}`} className="mt-1 inline-block break-all text-accent-text underline-offset-4 hover:underline">{row.email}</a>
        </div>
      </div>
      {row.blocked && <p className="mt-5 text-ink-soft">{row.name.split(' ')[0]} can’t place new orders.</p>}

      <dl className="mt-8 grid grid-cols-2 border-y border-line py-4">
        <div>
          <dt className="text-sm text-ink-mute">Spent</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums">{money(row.spent)}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-mute">Joined</dt>
          <dd className="mt-1 text-xl font-semibold first-letter:uppercase">{when(row.joined)}</dd>
        </div>
      </dl>

      <h3 className="mt-8 font-medium">{row.orders.length ? orderCount(row) : 'No orders yet'}</h3>
      <ul className="mt-2">
        {row.orders.map((order) => (
          <li key={order.id} className="flex items-center gap-4 border-b border-line py-3">
            <ShoePicture photo={order.items[0].photo} className="h-13 w-17" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{order.items.map((item) => item.name).join(', ')}</span>
              <span className="text-sm text-ink-mute">#{order.id} · {when(order.dates.open)}</span>
            </span>
            <span className="text-right">
              <span className="block tabular-nums">{money(orderTotal(order))}</span>
              <span className="text-sm text-ink-soft">{orderStatus[order.status].label}</span>
            </span>
          </li>
        ))}
      </ul>

      <h3 className="mt-8 font-medium">Address</h3>
      <address className="mt-2 leading-relaxed text-ink-soft not-italic">
        {row.address.map((line) => <span key={line} className="block">{line}</span>)}
      </address>
    </Drawer>
  )
}
