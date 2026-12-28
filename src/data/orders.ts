import type { Status } from '../components/ui/StatusMark'
import { daysFromNow } from '../lib/format'
import { customers, type Customer } from './customers'
import { shoes, type Shoe } from './shoes'

export type OrderStatus = 'open' | 'shipped' | 'delivered' | 'refunded'

/** Copies the shoe as it was sold, so later edits don’t change old orders. */
export type OrderItem = Pick<Shoe, 'name' | 'color' | 'price' | 'photo'> & { shoeId: string; size: number; quantity: number }

export type Order = {
  id: string
  customer: Pick<Customer, 'id' | 'name' | 'email' | 'address'>
  items: OrderItem[]
  shipping: number
  status: OrderStatus
  /** When the order reached each step. "open" is the day it was paid. */
  dates: Partial<Record<OrderStatus, Date>> & { open: Date }
}

export const orderStatus: Record<OrderStatus, Status> = {
  open: { label: 'To ship', mark: 'empty', tone: 'accent' },
  shipped: { label: 'Shipped', mark: 'half', tone: 'plain' },
  delivered: { label: 'Delivered', mark: 'full', tone: 'good' },
  refunded: { label: 'Refunded', mark: 'stopped', tone: 'danger' },
}

export const orderTotal = (order: Order) =>
  order.items.reduce((sum, item) => sum + item.price * item.quantity, order.shipping)

type Line = [shoe: string, size: number, quantity?: number]

function order(id: number, customerId: string, lines: Line[], status: OrderStatus, days: number): Order {
  const dates: Order['dates'] = { open: daysFromNow(-days) }
  if (status === 'shipped' || status === 'delivered') dates.shipped = daysFromNow(-days + 1.1)
  if (status === 'delivered') dates.delivered = daysFromNow(-days + 4.2)
  if (status === 'refunded') dates.refunded = daysFromNow(-days + 2.3)
  return {
    id: String(id),
    customer: customers.find((customer) => customer.id === customerId)!,
    items: lines.map(([shoeId, size, quantity = 1]) => {
      const { name, color, price } = shoes.find((shoe) => shoe.id === shoeId)!
      return { shoeId, name, color, price, size, quantity }
    }),
    shipping: 8,
    status,
    dates,
  }
}

export const orders: Order[] = [
  order(1048, 'nadia', [['swift', 38], ['harbor', 38]], 'open', 0.03),
  order(1047, 'tomas', [['ridge', 43]], 'open', 0.2),
  order(1046, 'ingrid', [['mast-chalk', 40]], 'open', 1.1),
  order(1045, 'owen', [['dockside', 44]], 'open', 1.4),
  order(1044, 'mei', [['swift-sky', 37], ['court', 37]], 'open', 2.2),
  order(1043, 'lucas', [['harbor', 42]], 'shipped', 2.6),
  order(1042, 'priya', [['swift-ink', 39]], 'shipped', 3.1),
  order(1041, 'samir', [['ridge-ink', 42]], 'shipped', 3.5),
  order(1040, 'greta', [['mast', 41]], 'refunded', 4.2),
  order(1039, 'daniel', [['court', 45], ['swift', 45]], 'shipped', 4.4),
  order(1038, 'nadia', [['dockside', 38]], 'delivered', 6.3),
  order(1037, 'lucas', [['swift-ink', 42]], 'delivered', 7.1),
  order(1036, 'ingrid', [['ridge', 40]], 'delivered', 8.4),
  order(1035, 'samir', [['harbor-moss', 42, 2]], 'delivered', 9.2),
  order(1034, 'mei', [['mast', 38]], 'delivered', 10.6),
  order(1033, 'joel', [['swift', 44]], 'refunded', 11.3),
  order(1032, 'sofia', [['harbor', 39]], 'delivered', 12.8),
  order(1031, 'daniel', [['ridge', 45]], 'delivered', 14.1),
]
