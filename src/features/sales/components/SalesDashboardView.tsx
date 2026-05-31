import { useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { SimpleBarChart } from '@/components/ui/SimpleBarChart'
import { Stack } from '@/components/ui/Stack'
import { StatItem, StatsGrid } from '@/components/ui/StatsGrid'
import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import {
  mockOrdersChart,
  mockRevenueChart,
} from '@/features/sales/data/buildSeedSalesData'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { DELIVERY_CHALLAN_STATUS } from '@/types/sales'

export function SalesDashboardView() {
  const quotations = useSalesStore((s) => s.quotations)
  const salesOrders = useSalesStore((s) => s.salesOrders)
  const invoices = useSalesStore((s) => s.invoices)
  const deliveryChallans = useSalesStore((s) => s.deliveryChallans)

  const pendingDeliveries = useMemo(
    () =>
      deliveryChallans.filter(
        (c) =>
          c.status === DELIVERY_CHALLAN_STATUS.pending ||
          c.status === DELIVERY_CHALLAN_STATUS.partially_delivered,
      ).length,
    [deliveryChallans],
  )

  const revenue = useMemo(
    () => invoices.reduce((sum, inv) => sum + inv.total, 0),
    [invoices],
  )

  const stats = [
    { to: '/sales/quotations', label: 'Quotations', value: String(quotations.length) },
    { to: '/sales/orders', label: 'Sales Orders', value: String(salesOrders.length) },
    { to: '/sales/invoices', label: 'Invoices', value: String(invoices.length) },
    { to: '/sales/delivery-challans', label: 'Pending Deliveries', value: String(pendingDeliveries) },
  ]

  return (
    <>
      <PageHeader title="Sales Dashboard" description="Overview of your sales pipeline" />
      <Stack>
        <StatsGrid items={stats} />
        <StatItem label="Revenue (mock)" value={formatCurrency(revenue)} />
        <div className="grid gap-4 lg:grid-cols-2">
          <SimpleBarChart title="Revenue trend" data={mockRevenueChart} />
          <SimpleBarChart title="Orders trend" data={mockOrdersChart} />
        </div>
        <Card title="Workflow">
          <p className="text-sm text-muted">
            Quotation → Sales Order → Delivery Challan → Invoice
          </p>
        </Card>
      </Stack>
    </>
  )
}
