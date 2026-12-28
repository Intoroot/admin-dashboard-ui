import type { OrderItem } from '../data/orders'
import { colors } from '../data/shoes'
import { money } from '../lib/format'
import { ShoePicture } from './ui/ShoePicture'

export const OrderItems = ({ items }: { items: OrderItem[] }) => (
  <ul className="mt-2">
    {items.map((item) => (
      <li key={`${item.shoeId}-${item.size}`} className="flex items-center gap-4 border-b border-line py-3">
        <ShoePicture photo={item.photo} className="h-16 w-21" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{item.name}</span>
          <span className="text-ink-soft">Size {item.size}, {colors[item.color].name.toLowerCase()}{item.quantity > 1 && ` × ${item.quantity}`}</span>
        </span>
        <span className="tabular-nums">{money(item.price * item.quantity)}</span>
      </li>
    ))}
  </ul>
)
