import { SalesSubNav } from '@/components/ui/SalesSubNav'
import { Outlet } from 'react-router-dom'

export function SalesLayout() {
  return (
    <>
      <SalesSubNav />
      <Outlet />
    </>
  )
}
