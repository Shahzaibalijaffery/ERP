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
import { TimelineComponent } from '@/components/ui/TimelineComponent'
import { ProductLink } from '@/features/products/components/ProductLink'
import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import { buildOrderTrace } from '@/features/sales/lib/buildTrace'
import {
  canCreateDeliveryChallan,
  getChallanInvoice,
  getOrderChallan,
} from '@/features/sales/lib/salesFlow'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'
import type { LineItem, TimelineEvent } from '@/types/sales'

export function SalesOrderDetailView() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const order = useSalesStore((s) => s.getSalesOrder(orderId ?? ''))
  const quotations = useSalesStore((s) => s.quotations)
  const deliveryChallans = useSalesStore((s) => s.deliveryChallans)
  const invoices = useSalesStore((s) => s.invoices)

  const quotation = useMemo(
    () => quotations.find((q) => q.id === order?.sourceId),
    [quotations, order?.sourceId],
  )
  const linkedChallan = useMemo(
    () => (order ? getOrderChallan(order.id, deliveryChallans) : undefined),
    [deliveryChallans, order],
  )
  const linkedInvoice = useMemo(
    () => (linkedChallan ? getChallanInvoice(linkedChallan.id, invoices) : undefined),
    [invoices, linkedChallan],
  )
  const showCreateChallan = order ? canCreateDeliveryChallan(order, deliveryChallans) : false

  const timeline: TimelineEvent[] = useMemo(() => {
    if (!order) return []
    return [
      { id: '1', label: 'Order created', date: order.createdAt, completed: true },
      {
        id: '2',
        label: 'Order confirmed',
        date: order.createdAt,
        completed: order.status !== 'draft',
      },
      {
        id: '3',
        label: 'Partially delivered',
        date: linkedChallan?.createdAt ?? order.createdAt,
        completed: order.status === 'partially_delivered' || order.status === 'completed',
      },
      {
        id: '4',
        label: 'Completed',
        date: linkedInvoice?.createdAt ?? order.createdAt,
        completed: order.status === 'completed',
      },
    ]
  }, [order, linkedChallan, linkedInvoice])

  const columns = useMemo(
    () => [
      { key: 'product', header: 'Product', render: (i: LineItem) => (
        <ProductLink productId={i.productId} productName={i.productName} />
      ) },
      { key: 'qty', header: 'Qty', render: (i: LineItem) => i.quantity },
      { key: 'price', header: 'Price', render: (i: LineItem) => formatCurrency(i.unitPrice) },
    ],
    [],
  )

  if (!order) return <PageLoader />

  return (
    <Stack>
      <DocumentHeader
        number={order.number}
        status={order.status}
        statusLabel={order.status.replace('_', ' ')}
        createdAt={order.createdAt}
        partyId={order.partyId}
        partyName={order.partyName}
      />
      <DocumentTrace links={buildOrderTrace(order, quotation, linkedChallan, linkedInvoice)} />
      <ActionButtons>
        {showCreateChallan && (
          <Button onClick={() => navigate(`/sales/delivery-challans/new?orderId=${order.id}`)}>
            {t('sales.action.deliver')}
          </Button>
        )}
        {linkedChallan && (
          <TextLink to={`/sales/delivery-challans/${linkedChallan.id}`}>
            {t('sales.action.viewChallan')}
          </TextLink>
        )}
        {linkedInvoice && (
          <TextLink to={`/sales/invoices/${linkedInvoice.id}`}>
            {t('sales.action.viewInvoice')}
          </TextLink>
        )}
      </ActionButtons>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Line items">
          <DataTable
            columns={columns}
            data={order.lineItems}
            emptyMessage="No items"
            getRowKey={(i) => i.id}
          />
        </Card>
        <Card title="Order timeline">
          <TimelineComponent events={timeline} />
        </Card>
      </div>
      <PriceSummaryCard totals={order} />
    </Stack>
  )
}
