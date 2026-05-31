import { featureFlags, type FeatureFlag } from '@/config/featureFlags'
import type { LabelKey } from '@/config/terminology/default'
import type { NavIconName } from '@/types/navigation'

export interface NavItem {
  path: string
  labelKey: LabelKey
  icon: NavIconName
  featureFlag?: FeatureFlag
}

export const navigation: NavItem[] = [
  { path: '/', labelKey: 'nav.dashboard', icon: 'dashboard' },
  { path: '/parties', labelKey: 'nav.parties', icon: 'parties' },
  { path: '/sales', labelKey: 'nav.sales', icon: 'sales', featureFlag: 'sales' },
  { path: '/inventory', labelKey: 'nav.inventory', icon: 'inventory', featureFlag: 'inventory' },
  { path: '/settings', labelKey: 'nav.settings', icon: 'settings' },
]

export function getVisibleNavigation(): NavItem[] {
  return navigation.filter(
    (item) => !item.featureFlag || featureFlags[item.featureFlag],
  )
}
