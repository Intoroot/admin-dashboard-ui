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

const customer = (id: string, name: string, joined: number, address: string[], blocked = false): Customer => ({
  id,
  name,
  email: `${name.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').replace(/ /g, '.')}@example.com`,
  address,
  joined: daysFromNow(-joined),
  blocked,
})

export const customers: Customer[] = [
  customer('nadia', 'Nadia Benali', 210, ['14 Rue Jean Jaurès', '20250 Casablanca', 'Morocco']),
  customer('tomas', 'Tomás Rey', 0.3, ['Calle Mayor 41', '28013 Madrid', 'Spain']),
  customer('ingrid', 'Ingrid Solheim', 164, ['Strandgaten 88', '5004 Bergen', 'Norway']),
  customer('owen', 'Owen Hartley', 1.5, ['7 Quay Street', 'Bristol BS1 4DJ', 'United Kingdom']),
  customer('mei', 'Mei Tanaka', 98, ['3-12 Motomachi', 'Yokohama 231-0861', 'Japan']),
  customer('lucas', 'Lucas Moreau', 121, ['22 Rue des Carmes', '44000 Nantes', 'France']),
  customer('priya', 'Priya Raman', 3.2, ['310 Harbor Avenue', 'Seattle, WA 98126', 'United States']),
  customer('samir', 'Samir Haddad', 77, ['9 Avenue Habib Bourguiba', '1000 Tunis', 'Tunisia']),
  customer('greta', 'Greta Lindholm', 4.5, ['Skeppsbron 16', '111 30 Stockholm', 'Sweden']),
  customer('daniel', 'Daniel Osei', 52, ['5 Marine Drive', 'Accra', 'Ghana']),
  customer('joel', 'Joel Whitaker', 13, ['64 Wharf Road', 'Portland, ME 04101', 'United States'], true),
  customer('sofia', 'Sofia Almeida', 12.9, ['Rua da Alfândega 30', '4050-029 Porto', 'Portugal']),
]
