import { useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ItemList } from '@/components/ui/ItemList'
import { canEditQuotation } from '@/features/sales/lib/canEdit'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'

interface ProductSalesUsageProps {
  productId: string
}

export function ProductSalesUsage({ productId }: ProductSalesUsageProps) {
  const quotations = useSalesStore((s) => s.quotations)
  const salesOrders = useSalesStore((s) => s.salesOrders)
  const invoices = useSalesStore((s) => s.invoices)

  const items = useMemo(() => {
    const hasProduct = (lineItems: { productId: string }[]) =>
      lineItems.some((item) => item.productId === productId)

    const quotationItems = quotations
      .filter((q) => hasProduct(q.lineItems))
      .map((q) => ({
        id: q.id,
        href: canEditQuotation(q) ? `/sales/quotations/${q.id}/edit` : '/sales/quotations',
        title: `${q.number} (Quotation)`,
        meta: q.partyName,
      }))

    const orderItems = salesOrders
      .filter((o) => hasProduct(o.lineItems))
      .map((o) => ({
        id: o.id,
        href: `/sales/orders/${o.id}`,
        title: `${o.number} (Sales Order)`,
        meta: o.partyName,
      }))

    const invoiceItems = invoices
      .filter((i) => hasProduct(i.lineItems))
      .map((i) => ({
        id: i.id,
        href: `/sales/invoices/${i.id}`,
        title: `${i.number} (Invoice)`,
        meta: i.partyName,
      }))

    return [...quotationItems, ...orderItems, ...invoiceItems]
  }, [quotations, salesOrders, invoices, productId])

  return (
    <Card title={t('products.sales.title')}>
      {items.length === 0 ? (
        <EmptyState message={t('products.sales.empty')} />
      ) : (
        <ItemList items={items} />
      )}
    </Card>
  )
}
