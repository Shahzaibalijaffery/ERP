import { useNavigate } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProductLineItemsForm } from '@/features/sales/components/ProductLineItemsForm'
import { useSalesStore } from '@/features/sales/store/salesStore'

export function QuotationCreateView() {
  const navigate = useNavigate()
  const createQuotation = useSalesStore((s) => s.createQuotation)

  return (
    <>
      <PageHeader title="Create Quotation" description="Add products and save as draft" />
      <Card>
        <ProductLineItemsForm
          mode="quotation"
          onSubmit={(input) => {
            createQuotation(input)
            navigate('/sales/quotations')
          }}
        />
      </Card>
    </>
  )
}
