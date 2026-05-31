import { Outlet } from 'react-router-dom'
import { AppShell } from '@/components/ui/AppShell'

export function AppLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}
