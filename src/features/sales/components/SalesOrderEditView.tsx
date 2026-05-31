import { useNavigate, useParams } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageLoader } from '@/components/ui/PageLoader'
import { TextLink } from '@/components/ui/TextLink'
import { ProductLineItemsForm } from '@/features/sales/components/ProductLineItemsForm'
import { canEditSalesOrder, getDocumentDiscount } from '@/features/sales/lib/canEdit'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'

export function SalesOrderEditView() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const order = useSalesStore((s) => s.getSalesOrder(orderId ?? ''))
  const deliveryChallans = useSalesStore((s) => s.deliveryChallans)
  const updateSalesOrder = useSalesStore((s) => s.updateSalesOrder)

  if (!order) return <PageLoader />

  if (!canEditSalesOrder(order, deliveryChallans)) {
    return (
      <>
        <TextLink to={`/sales/orders/${order.id}`}>{t('sales.edit.back')}</TextLink>
        <PageHeader title={t('sales.edit.order.title')} description={order.number} />
        <Card>
          <EmptyState message={t('sales.edit.notAllowed.order')} />
        </Card>
      </>
    )
  }

  return (
    <>
      <TextLink to={`/sales/orders/${order.id}`}>{t('sales.edit.back')}</TextLink>
      <PageHeader
        title={t('sales.edit.order.title')}
        description={`${order.number} — ${order.partyName}`}
      />
      <Card>
        <ProductLineItemsForm
          mode="salesOrder"
          partyName={order.partyName}
          submitLabel={t('sales.edit.order.submit')}
          initialValues={{
            documentDiscount: getDocumentDiscount(order.discountTotal, order.lineItems),
            lineItems: order.lineItems.map(({ id: _id, ...item }) => item),
          }}
          onSubmit={(input) => {
            const updated = updateSalesOrder(order.id, input)
            if (updated) navigate(`/sales/orders/${updated.id}`)
          }}
        />
      </Card>
    </>
  )
}
