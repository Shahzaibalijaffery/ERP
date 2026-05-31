import { useCallback, useState } from 'react'
import { SIDEBAR_STORAGE_KEY } from '@/config/sidebar'

function readCollapsed(): boolean {
  return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
}

interface UseSidebarCollapseResult {
  collapsed: boolean
  toggle: () => void
}

export function useSidebarCollapse(): UseSidebarCollapseResult {
  const [collapsed, setCollapsed] = useState(readCollapsed)

  const toggle = useCallback(() => {
    setCollapsed((current) => {
      const next = !current
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
      return next
    })
  }, [])

  return { collapsed, toggle }
}
