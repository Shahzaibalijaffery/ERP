import { getVisibleNavigation } from '@/config/navigation'
import { t } from '@/config/terminology/default'
import { NavLinkItem } from '@/components/ui/NavLinkItem'
import { SidebarToggle } from '@/components/ui/SidebarToggle'
import { NavIcon } from '@/components/ui/NavIcon'
import { useSidebarCollapse } from '@/hooks/useSidebarCollapse'
import { cn } from '@/lib/utils'

export function Sidebar() {
  const items = getVisibleNavigation()
  const { collapsed, toggle } = useSidebarCollapse()

  return (
    <aside
      className={cn(
        'sticky top-0 flex h-screen shrink-0 flex-col border-r border-border bg-panel transition-[width] duration-200',
        collapsed ? 'w-16' : 'w-56',
      )}
    >
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-border',
          collapsed ? 'justify-center px-2' : 'px-4',
        )}
      >
        {collapsed ? (
          <NavIcon name="dashboard" className="size-6 text-primary" />
        ) : (
          <span className="text-lg font-semibold text-foreground">{t('app.title')}</span>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
        {items.map((item) => (
          <NavLinkItem
            key={item.path}
            to={item.path}
            label={t(item.labelKey)}
            icon={item.icon}
            end={item.path === '/'}
            collapsed={collapsed}
          />
        ))}
      </nav>

      <div className="shrink-0 border-t border-border p-2">
        <SidebarToggle collapsed={collapsed} onToggle={toggle} />
      </div>
    </aside>
  )
}
