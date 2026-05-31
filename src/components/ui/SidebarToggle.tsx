import { Button } from '@/components/ui/Button'
import { NavIcon } from '@/components/ui/NavIcon'
import { t } from '@/config/terminology/default'

interface SidebarToggleProps {
  collapsed: boolean
  onToggle: () => void
}

export function SidebarToggle({ collapsed, onToggle }: SidebarToggleProps) {
  return (
    <Button
      variant="ghost"
      onClick={onToggle}
      aria-label={collapsed ? t('sidebar.expand') : t('sidebar.collapse')}
      className="w-full justify-center"
    >
      <NavIcon name={collapsed ? 'chevron-right' : 'chevron-left'} />
    </Button>
  )
}
