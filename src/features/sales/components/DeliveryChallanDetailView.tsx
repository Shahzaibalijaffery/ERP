import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ActionButtons } from '@/components/ui/ActionButtons'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { DocumentHeader } from '@/components/ui/DocumentHeader'
import { DocumentTrace } from '@/components/ui/DocumentTrace'
import { PageLoader } from '@/components/ui/PageLoader'
import { PriceSummaryCard } from '@/components/ui/PriceSummaryCard'
import { Stack } from '@/components/ui/Stack'
import { TextLink } from '@/components/ui/TextLink'
import { ProductLink } from '@/features/products/components/ProductLink'
import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import { buildChallanTrace } from '@/features/sales/lib/buildTrace'
import { canGenerateInvoice, getChallanInvoice } from '@/features/sales/lib/salesFlow'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'
import type { DeliveryLineItem } from '@/types/sales'

export function DeliveryChallanDetailView() {
  const { challanId } = useParams()
  const navigate = useNavigate()
  const challan = useSalesStore((s) => s.getDeliveryChallan(challanId ?? ''))
  const createInvoiceFromChallan = useSalesStore((s) => s.createInvoiceFromChallan)
  const salesOrders = useSalesStore((s) => s.salesOrders)
  const invoices = useSalesStore((s) => s.invoices)

  const order = useMemo(
    () => salesOrders.find((o) => o.id === challan?.salesOrderId),
    [salesOrders, challan?.salesOrderId],
  )
  const linkedInvoice = useMemo(
    () => (challan ? getChallanInvoice(challan.id, invoices) : undefined),
    [invoices, challan],
  )
  const showGenerateInvoice = challan ? canGenerateInvoice(challan, invoices) : false

  const columns = useMemo(
    () => [
      { key: 'product', header: 'Product', render: (i: DeliveryLineItem) => (
        <ProductLink productId={i.productId} productName={i.productName} />
      ) },
      { key: 'ordered', header: 'Ordered', render: (i: DeliveryLineItem) => i.orderedQuantity },
      { key: 'delivered', header: 'Delivered', render: (i: DeliveryLineItem) => i.deliveredQuantity },
      { key: 'price', header: 'Price', render: (i: DeliveryLineItem) => formatCurrency(i.unitPrice) },
    ],
    [],
  )

  if (!challan) return <PageLoader />

  function handleGenerateInvoice() {
    if (!challan) return
    const invoice = createInvoiceFromChallan(challan.id)
    if (invoice) navigate(`/sales/invoices/${invoice.id}`)
  }

  return (
    <Stack>
      <DocumentHeader
        number={challan.number}
        status={challan.status}
        statusLabel={challan.status.replace('_', ' ')}
        createdAt={challan.createdAt}
        partyId={challan.partyId}
        partyName={challan.partyName}
      />
      <DocumentTrace links={buildChallanTrace(challan, order, linkedInvoice)} />
      <ActionButtons>
        {showGenerateInvoice && (
          <Button onClick={handleGenerateInvoice}>{t('sales.action.generateInvoice')}</Button>
        )}
        {linkedInvoice && (
          <TextLink to={`/sales/invoices/${linkedInvoice.id}`}>
            {t('sales.action.viewInvoice')}
          </TextLink>
        )}
        {order && (
          <TextLink to={`/sales/orders/${order.id}`}>{t('sales.action.viewOrder')}</TextLink>
        )}
      </ActionButtons>
      <Card title="Delivery items">
        <DataTable
          columns={columns}
          data={challan.lineItems}
          emptyMessage="No items"
          getRowKey={(i) => i.id}
        />
      </Card>
      <PriceSummaryCard totals={challan} />
    </Stack>
  )
}
