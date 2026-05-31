import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'

const salesNavItems = [
  { path: '/sales', label: 'Dashboard', end: true },
  { path: '/sales/quotations', label: 'Quotations' },
  { path: '/sales/orders', label: 'Sales Orders' },
  { path: '/sales/delivery-challans', label: 'Delivery Challans' },
  { path: '/sales/invoices', label: 'Invoices' },
]

export function SalesSubNav() {
  return (
    <nav className="mb-6 flex flex-wrap gap-1 rounded-lg border border-border bg-panel p-1">
      {salesNavItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'rounded-md px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground hover:bg-accent',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
