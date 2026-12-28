import type { Status } from '../components/ui/StatusMark'
import { daysFromNow } from '../lib/format'

export type Customer = {
  id: string
  name: string
  email: string
  address: string[]
  joined: Date
  /** Blocked customers can sign in but can’t place orders. */
  blocked: boolean
}

export type CustomerStatus = 'new' | 'returning' | 'blocked'

export const customerStatus: Record<CustomerStatus, Status> = {
  new: { label: 'New', mark: 'half', tone: 'accent' },
  returning: { label: 'Returning', mark: 'full', tone: 'good' },
  blocked: { label: 'Blocked', mark: 'stopped', tone: 'danger' },
}

const customer = (number: number, joined: number, city: string, country: string, blocked = false): Customer => ({
  id: `c${number}`,
  name: `Customer ${number}`,
  email: `customer${number}@example.com`,
  address: [`${number} Main Street`, city, country],
  joined: daysFromNow(-joined),
  blocked,
})

export const customers: Customer[] = [
  customer(1, 210, '20250 Casablanca', 'Morocco'),
  customer(2, 0.3, '28013 Madrid', 'Spain'),
  customer(3, 164, '5004 Bergen', 'Norway'),
  customer(4, 1.5, 'Bristol BS1 4DJ', 'United Kingdom'),
  customer(5, 98, 'Yokohama 231-0861', 'Japan'),
  customer(6, 121, '44000 Nantes', 'France'),
  customer(7, 3.2, 'Seattle, WA 98126', 'United States'),
  customer(8, 77, '1000 Tunis', 'Tunisia'),
  customer(9, 4.5, '111 30 Stockholm', 'Sweden'),
  customer(10, 52, 'Accra', 'Ghana'),
  customer(11, 13, 'Portland, ME 04101', 'United States', true),
  customer(12, 12.9, '4050-029 Porto', 'Portugal'),
]
