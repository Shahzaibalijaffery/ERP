import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ActionButtons } from '@/components/ui/ActionButtons'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { DocumentHeader } from '@/components/ui/DocumentHeader'
import { DocumentTrace } from '@/components/ui/DocumentTrace'
import { FormModal } from '@/components/ui/FormModal'
import { PageLoader } from '@/components/ui/PageLoader'
import { PriceSummaryCard } from '@/components/ui/PriceSummaryCard'
import { Stack } from '@/components/ui/Stack'
import { StatusBadge, getQuotationStatusVariant } from '@/components/ui/StatusBadge'
import { TextLink } from '@/components/ui/TextLink'
import { ProductLink } from '@/features/products/components/ProductLink'
import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import { buildInvoiceTrace } from '@/features/sales/lib/buildTrace'
import { canEditInvoicePayment } from '@/features/sales/lib/canEdit'
import { InvoicePaymentModal } from '@/features/sales/components/InvoicePaymentModal'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'
import type { LineItem, PaymentStatus } from '@/types/sales'

export function InvoiceDetailView() {
  const { invoiceId } = useParams()
  const [showPrintModal, setShowPrintModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const invoice = useSalesStore((s) => s.getInvoice(invoiceId ?? ''))
  const updateInvoicePayment = useSalesStore((s) => s.updateInvoicePayment)
  const deliveryChallans = useSalesStore((s) => s.deliveryChallans)
  const salesOrders = useSalesStore((s) => s.salesOrders)
  const quotations = useSalesStore((s) => s.quotations)

  const challan = useMemo(
    () => deliveryChallans.find((c) => c.id === invoice?.deliveryChallanId),
    [deliveryChallans, invoice?.deliveryChallanId],
  )
  const order = useMemo(
    () => salesOrders.find((o) => o.id === challan?.salesOrderId),
    [salesOrders, challan?.salesOrderId],
  )
  const quotation = useMemo(
    () => quotations.find((q) => q.id === order?.sourceId),
    [quotations, order?.sourceId],
  )

  const columns = useMemo(
    () => [
      { key: 'product', header: 'Product', render: (i: LineItem) => (
        <ProductLink productId={i.productId} productName={i.productName} />
      ) },
      { key: 'qty', header: 'Qty', render: (i: LineItem) => i.quantity },
      { key: 'price', header: 'Unit price', render: (i: LineItem) => formatCurrency(i.unitPrice) },
      { key: 'tax', header: 'Tax %', render: (i: LineItem) => `${i.taxRate}%` },
      { key: 'discount', header: 'Discount', render: (i: LineItem) => formatCurrency(i.discount) },
    ],
    [],
  )

  if (!invoice) return <PageLoader />

  return (
    <Stack>
      <DocumentHeader
        number={invoice.number}
        status={invoice.status}
        statusLabel={invoice.status}
        createdAt={invoice.createdAt}
        partyId={invoice.partyId}
        partyName={invoice.partyName}
      />
      <DocumentTrace links={buildInvoiceTrace(invoice, challan, order, quotation)} />
      <div className="flex flex-wrap gap-2">
        <StatusBadge label={`Payment: ${invoice.paymentStatus}`} variant={getQuotationStatusVariant(invoice.paymentStatus)} />
      </div>
      <ActionButtons>
        {canEditInvoicePayment(invoice) && (
          <Button variant="ghost" onClick={() => setShowPaymentModal(true)}>
            {t('common.edit')} payment
          </Button>
        )}
        <Button variant="ghost" onClick={() => setShowPrintModal(true)}>
          Print / PDF
        </Button>
        {challan && (
          <TextLink to={`/sales/delivery-challans/${challan.id}`}>View Challan</TextLink>
        )}
      </ActionButtons>
      <Card title="Invoice items">
        <DataTable
          columns={columns}
          data={invoice.lineItems}
          emptyMessage="No items"
          getRowKey={(i) => i.id}
        />
      </Card>
      <PriceSummaryCard totals={invoice} title="Tax & total breakdown" />
      <FormModal
        open={showPrintModal}
        title="Print preview (mock)"
        onClose={() => setShowPrintModal(false)}
      >
        <p className="text-sm text-muted">
          PDF export will be connected when the backend is ready. Invoice {invoice.number} is ready to print.
        </p>
      </FormModal>
      <InvoicePaymentModal
        invoice={invoice}
        open={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSave={(id, paymentStatus: PaymentStatus) => {
          updateInvoicePayment(id, paymentStatus)
        }}
      />
    </Stack>
  )
}
