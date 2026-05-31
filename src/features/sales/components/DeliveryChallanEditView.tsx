import { useNavigate, useParams } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageLoader } from '@/components/ui/PageLoader'
import { TextLink } from '@/components/ui/TextLink'
import { DeliveryChallanItemsForm } from '@/features/sales/components/DeliveryChallanItemsForm'
import { canEditDeliveryChallan } from '@/features/sales/lib/canEdit'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'

export function DeliveryChallanEditView() {
  const { challanId } = useParams()
  const navigate = useNavigate()
  const challan = useSalesStore((s) => s.getDeliveryChallan(challanId ?? ''))
  const invoices = useSalesStore((s) => s.invoices)
  const updateDeliveryChallan = useSalesStore((s) => s.updateDeliveryChallan)

  if (!challan) return <PageLoader />

  if (!canEditDeliveryChallan(challan, invoices)) {
    return (
      <>
        <TextLink to={`/sales/delivery-challans/${challan.id}`}>{t('sales.edit.back')}</TextLink>
        <PageHeader title={t('sales.edit.challan.title')} description={challan.number} />
        <Card>
          <EmptyState message={t('sales.edit.notAllowed.challan')} />
        </Card>
      </>
    )
  }

  return (
    <>
      <TextLink to={`/sales/delivery-challans/${challan.id}`}>{t('sales.edit.back')}</TextLink>
      <PageHeader
        title={t('sales.edit.challan.title')}
        description={`${challan.number} — ${challan.partyName}`}
      />
      <Card title="Delivery quantities">
        <DeliveryChallanItemsForm
          initialItems={challan.lineItems}
          submitLabel={t('sales.edit.challan.submit')}
          onSubmit={(items) => {
            const updated = updateDeliveryChallan(challan.id, items)
            if (updated) navigate(`/sales/delivery-challans/${updated.id}`)
          }}
        />
      </Card>
    </>
  )
}
