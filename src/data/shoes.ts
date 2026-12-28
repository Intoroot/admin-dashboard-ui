import type { Status } from '../components/ui/StatusMark'

export const shapes = { sneaker: 'Sneaker', runner: 'Runner', hightop: 'High-top', boot: 'Boot', loafer: 'Loafer' }
export type Shape = keyof typeof shapes

export const colors = {
  chalk: { name: 'Chalk', hex: '#f7f4ee' },
  ink: { name: 'Ink', hex: '#2b2b33' },
  violet: { name: 'Violet', hex: '#6a55dc' },
  clay: { name: 'Clay', hex: '#c2613c' },
  moss: { name: 'Moss', hex: '#66774a' },
  sky: { name: 'Sky', hex: '#86afd8' },
  walnut: { name: 'Walnut', hex: '#7a4b2e' },
}
export type Color = keyof typeof colors

export const sizes = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46]

export type Shoe = {
  id: string
  name: string
  shape: Shape
  color: Color
  price: number
  /** A web address, or a file in public/ such as './shoes/harbor.jpg'. */
  photo?: string
  about: string
  /** Hidden shoes stay here but customers can’t see them. */
  visible: boolean
  /** Pairs left, by size. A missing size counts as zero. */
  stock: Record<number, number>
}

export type ShoeStatus = 'selling' | 'low' | 'soldout' | 'hidden'

export const shoeStatus: Record<ShoeStatus, Status> = {
  selling: { label: 'In stock', mark: 'full', tone: 'good' },
  low: { label: 'Low stock', mark: 'half', tone: 'accent' },
  soldout: { label: 'Sold out', mark: 'stopped', tone: 'danger' },
  hidden: { label: 'Hidden', mark: 'empty', tone: 'plain' },
}

/** A shoe is low on stock at this many pairs or fewer. */
const lowStock = 12

export const pairsLeft = (shoe: Shoe) => Object.values(shoe.stock).reduce((sum, pairs) => sum + pairs, 0)

export function statusOfShoe(shoe: Shoe): ShoeStatus {
  if (!shoe.visible) return 'hidden'
  const pairs = pairsLeft(shoe)
  return pairs === 0 ? 'soldout' : pairs <= lowStock ? 'low' : 'selling'
}

function shoe(id: string, name: string, shape: Shape, color: Color, price: number, pairs: number[], about: string, visible = true): Shoe {
  return { id, name, shape, color, price, about, visible, stock: Object.fromEntries(sizes.map((size, index) => [size, pairs[index] ?? 0])) }
}

export const shoes: Shoe[] = [
  shoe('harbor', 'Harbor Low', 'sneaker', 'chalk', 95, [3, 5, 8, 9, 7, 11, 14, 12, 6, 4, 2], 'An everyday leather sneaker with a stitched rubber sole. Runs true to size.'),
  shoe('swift', 'Swift 2', 'runner', 'violet', 130, [0, 2, 4, 6, 9, 12, 10, 8, 5, 3, 0], 'A light daily running shoe with a soft heel and a knitted upper.'),
  shoe('mast', 'Mast High', 'hightop', 'ink', 110, [0, 0, 1, 2, 0, 3, 2, 0, 1, 0, 0], 'A canvas high-top with a padded ankle and flat cotton laces.'),
  shoe('dockside', 'Dockside Loafer', 'loafer', 'walnut', 145, [2, 3, 4, 6, 6, 8, 9, 5, 3, 1, 0], 'A soft leather loafer that slips on. No break-in needed.'),
  shoe('ridge', 'Ridge Boot', 'boot', 'clay', 190, [0, 2, 3, 5, 5, 7, 8, 6, 4, 2, 1], 'A pull-on boot in waxed suede. Stretch panels at both ankles.'),
  shoe('harbor-moss', 'Harbor Low', 'sneaker', 'moss', 95, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'The Harbor Low in moss suede.'),
  shoe('swift-sky', 'Swift 2', 'runner', 'sky', 130, [1, 3, 5, 7, 7, 6, 8, 5, 4, 2, 1], 'The Swift 2 in sky blue with a white sole.'),
  shoe('mast-chalk', 'Mast High', 'hightop', 'chalk', 110, [2, 4, 5, 5, 6, 8, 9, 7, 3, 2, 1], 'The Mast High in off-white canvas.'),
  shoe('ridge-ink', 'Ridge Boot', 'boot', 'ink', 190, [0, 0, 0, 1, 2, 0, 3, 1, 0, 0, 0], 'The Ridge Boot in black leather.'),
  shoe('court', 'Court Classic', 'sneaker', 'clay', 88, [4, 5, 6, 8, 8, 9, 9, 7, 5, 3, 2], 'A slim suede sneaker with a gum sole.'),
  shoe('dockside-moss', 'Dockside Loafer', 'loafer', 'moss', 145, [0, 0, 2, 4, 4, 5, 6, 4, 2, 0, 0], 'Arrives with the spring range.', false),
  shoe('swift-ink', 'Swift 2', 'runner', 'ink', 130, [2, 4, 6, 8, 10, 13, 12, 9, 6, 4, 2], 'The Swift 2 in black with a light sole.'),
]
