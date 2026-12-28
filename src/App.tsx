import { Footprints, Package, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Shell } from './components/Shell'
import { ToastProvider } from './components/ui/Toast'
import { you } from './config'
import { customers as sampleCustomers } from './data/customers'
import { orders as sampleOrders } from './data/orders'
import { shoes as sampleShoes } from './data/shoes'
import { useList } from './lib/useList'
import { Customers } from './screens/Customers'
import { Orders } from './screens/Orders'
import { Shoes } from './screens/Shoes'

const screens = ['orders', 'shoes', 'customers'] as const
type Screen = (typeof screens)[number]

const screenFromUrl = (): Screen => screens.find((screen) => `#${screen}` === location.hash) ?? 'orders'

export default function App() {
  const [screen, setScreen] = useState(screenFromUrl)
  const orders = useList(sampleOrders)
  const shoes = useList(sampleShoes)
  const customers = useList(sampleCustomers)

  // Orders show the current photo of each shoe.
  const ordersWithPhotos = orders.items.map((order) => ({
    ...order,
    items: order.items.map((item) => ({ ...item, photo: shoes.items.find((shoe) => shoe.id === item.shoeId)?.photo ?? item.photo })),
  }))

  useEffect(() => {
    const follow = () => {
      setScreen(screenFromUrl())
      scrollTo(0, 0)
    }
    addEventListener('hashchange', follow)
    return () => removeEventListener('hashchange', follow)
  }, [])

  return (
    <ToastProvider>
      <Shell
        active={screen}
        person={you}
        items={[
          { id: 'orders', name: 'Orders', icon: Package, count: orders.items.filter((order) => order.status === 'open').length },
          { id: 'shoes', name: 'Shoes', icon: Footprints },
          { id: 'customers', name: 'Customers', icon: Users },
        ]}
      >
        {screen === 'orders' && <Orders orders={ordersWithPhotos} onChange={orders.save} />}
        {screen === 'shoes' && <Shoes shoes={shoes.items} onSave={shoes.save} onRemove={shoes.remove} />}
        {screen === 'customers' && <Customers customers={customers.items} orders={ordersWithPhotos} onChange={customers.save} onRemove={customers.remove} />}
      </Shell>
    </ToastProvider>
  )
}
