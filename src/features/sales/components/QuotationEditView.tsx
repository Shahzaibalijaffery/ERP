import { useNavigate, useParams } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageLoader } from '@/components/ui/PageLoader'
import { TextLink } from '@/components/ui/TextLink'
import { ProductLineItemsForm } from '@/features/sales/components/ProductLineItemsForm'
import { canEditQuotation, getDocumentDiscount } from '@/features/sales/lib/canEdit'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'

export function QuotationEditView() {
  const { quotationId } = useParams()
  const navigate = useNavigate()
  const quotation = useSalesStore((s) => s.getQuotation(quotationId ?? ''))
  const updateQuotation = useSalesStore((s) => s.updateQuotation)

  if (!quotation) return <PageLoader />

  if (!canEditQuotation(quotation)) {
    return (
      <>
        <TextLink to="/sales/quotations">{t('sales.quotations.back')}</TextLink>
        <PageHeader title={t('sales.edit.quotation.title')} description={quotation.number} />
        <Card>
          <EmptyState message={t('sales.edit.notAllowed.quotation')} />
        </Card>
      </>
    )
  }

  return (
    <>
      <TextLink to="/sales/quotations">{t('sales.quotations.back')}</TextLink>
      <PageHeader
        title={t('sales.edit.quotation.title')}
        description={`${quotation.number} — ${quotation.partyName}`}
      />
      <Card>
        <ProductLineItemsForm
          mode="quotation"
          submitLabel={t('sales.edit.quotation.submit')}
          initialValues={{
            partyId: quotation.partyId,
            notes: quotation.notes,
            status: quotation.status,
            documentDiscount: getDocumentDiscount(quotation.discountTotal, quotation.lineItems),
            lineItems: quotation.lineItems.map(({ id: _id, ...item }) => item),
          }}
          onSubmit={(input) => {
            const updated = updateQuotation(quotation.id, input)
            if (updated) navigate('/sales/quotations')
          }}
        />
      </Card>
    </>
  )
}
