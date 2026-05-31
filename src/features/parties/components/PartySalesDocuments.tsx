import { useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ItemList } from '@/components/ui/ItemList'
import { TextLink } from '@/components/ui/TextLink'
import { canEditQuotation } from '@/features/sales/lib/canEdit'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'

interface PartySalesDocumentsProps {
  partyId: string
}

export function PartySalesDocuments({ partyId }: PartySalesDocumentsProps) {
  const quotations = useSalesStore((s) => s.quotations)
  const salesOrders = useSalesStore((s) => s.salesOrders)
  const invoices = useSalesStore((s) => s.invoices)

  const items = useMemo(() => {
    const quotationItems = quotations
      .filter((q) => q.partyId === partyId)
      .map((q) => ({
        id: q.id,
        href: canEditQuotation(q) ? `/sales/quotations/${q.id}/edit` : '/sales/quotations',
        title: `${q.number} (Quotation)`,
        meta: q.status,
      }))

    const orderItems = salesOrders
      .filter((o) => o.partyId === partyId)
      .map((o) => ({
        id: o.id,
        href: `/sales/orders/${o.id}`,
        title: `${o.number} (Sales Order)`,
        meta: o.status.replace('_', ' '),
      }))

    const invoiceItems = invoices
      .filter((i) => i.partyId === partyId)
      .map((i) => ({
        id: i.id,
        href: `/sales/invoices/${i.id}`,
        title: `${i.number} (Invoice)`,
        meta: i.paymentStatus,
      }))

    return [...quotationItems, ...orderItems, ...invoiceItems]
  }, [quotations, salesOrders, invoices, partyId])

  return (
    <Card title={t('parties.sales.title')}>
      {items.length === 0 ? (
        <EmptyState message={t('parties.sales.empty')} />
      ) : (
        <ItemList items={items} />
      )}
      <TextLink to="/sales/quotations/new">{t('parties.sales.createQuotation')}</TextLink>
    </Card>
  )
}
