import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { NavIcon } from '@/components/ui/NavIcon'
import type { NavIconName } from '@/types/navigation'

interface NavLinkItemProps {
  to: string
  label: string
  icon: NavIconName
  end?: boolean
  collapsed?: boolean
}

export function NavLinkItem({
  to,
  label,
  icon,
  end,
  collapsed = false,
}: NavLinkItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      aria-label={label}
      className={({ isActive }) =>
        cn(
          'flex items-center rounded-md text-sm font-medium transition-colors',
          collapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2',
          isActive
            ? 'bg-primary text-primary-foreground'
            : 'text-foreground hover:bg-accent',
        )
      }
    >
      <NavIcon name={icon} />
      {!collapsed && <span className="truncate">{label}</span>}
    </NavLink>
  )
}
