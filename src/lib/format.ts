import { currency, locale } from '../config'

const moneyFormat = new Intl.NumberFormat(locale, { style: 'currency', currency })
const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
const shortDate = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' })
const longDate = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' })

export const money = (amount: number) => moneyFormat.format(amount)

const dayNumber = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000

/** "5 minutes ago", "yesterday", "in 3 days", then a plain date after a week. */
export function when(date: Date) {
  const days = dayNumber(date) - dayNumber(new Date())
  if (days === 0) {
    const minutes = Math.round((date.getTime() - Date.now()) / 60_000)
    return Math.abs(minutes) < 60 ? relative.format(minutes, 'minute') : relative.format(Math.round(minutes / 60), 'hour')
  }
  if (Math.abs(days) < 7) return relative.format(days, 'day')
  return (date.getFullYear() === new Date().getFullYear() ? shortDate : longDate).format(date)
}

/** Sample data uses this, so the dates always look recent. */
export const daysFromNow = (days: number) => new Date(Date.now() + days * 86_400_000)

/** "Alex Smith" gives AS, "Customer 12" gives C12 and a single word like "Intoroot" gives IN. */
export function initials(name: string) {
  const [first, second] = name.split(' ').filter(Boolean)
  if (!second) return name.slice(0, 2).toUpperCase()
  return (first[0] + (/^\d+$/.test(second) ? second : second[0])).toUpperCase()
}
