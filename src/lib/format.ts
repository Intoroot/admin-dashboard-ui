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

/** "Nadia Benali" gives NB, a single word like "Intoroot" gives IN. */
export function initials(name: string) {
  const words = name.split(' ').filter(Boolean)
  return (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase()
}
