import { useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { ContentLoader } from '@/components/ui/ContentLoader'
import { EmptyState } from '@/components/ui/EmptyState'
import { ItemList } from '@/components/ui/ItemList'
import { PageHeader } from '@/components/ui/PageHeader'
import { Stack } from '@/components/ui/Stack'
import { StatsGrid } from '@/components/ui/StatsGrid'
import { TextLink } from '@/components/ui/TextLink'
import { useParties } from '@/features/parties/hooks/useParties'
import { useProducts } from '@/features/products/hooks/useProducts'
import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { SALES_ORDER_STATUS } from '@/types/sales'
import { t } from '@/config/terminology/default'

export function DashboardView() {
  const { parties, isLoading: partiesLoading } = useParties()
  const { products, isLoading: productsLoading } = useProducts()
  const salesOrders = useSalesStore((s) => s.salesOrders)
  const invoices = useSalesStore((s) => s.invoices)

  const openOrders = useMemo(
    () =>
      salesOrders.filter(
        (o) => o.status !== SALES_ORDER_STATUS.completed && o.status !== SALES_ORDER_STATUS.cancelled,
      ).length,
    [salesOrders],
  )

  const revenue = useMemo(() => invoices.reduce((sum, inv) => sum + inv.total, 0), [invoices])

  const isLoading = partiesLoading || productsLoading

  const stats = useMemo(
    () => [
      {
        to: '/parties',
        label: t('dashboard.stats.parties'),
        value: partiesLoading ? '…' : String(parties.length),
      },
      {
        to: '/sales/orders',
        label: t('dashboard.stats.sales'),
        value: String(openOrders),
      },
      {
        to: '/sales/invoices',
        label: t('dashboard.stats.revenue'),
        value: formatCurrency(revenue),
      },
      {
        to: '/inventory',
        label: t('dashboard.stats.items'),
        value: productsLoading ? '…' : String(products.length),
      },
    ],
    [parties.length, partiesLoading, openOrders, revenue, products.length, productsLoading],
  )

  const recentParties = useMemo(
    () =>
      parties.slice(0, 5).map((party) => ({
        id: party.id,
        href: `/parties/${party.id}`,
        title: party.name,
        meta: party.email,
      })),
    [parties],
  )

  return (
    <>
      <PageHeader title={t('nav.dashboard')} description={t('dashboard.subtitle')} />
      <Stack>
        <StatsGrid items={stats} />
        <Card title={t('dashboard.recent.title')}>
          {isLoading ? (
            <ContentLoader />
          ) : recentParties.length === 0 ? (
            <Stack>
              <EmptyState message={t('dashboard.recent.empty')} />
              <TextLink to="/parties">{t('parties.form.submit')}</TextLink>
            </Stack>
          ) : (
            <ItemList items={recentParties} />
          )}
        </Card>
      </Stack>
    </>
  )
}
