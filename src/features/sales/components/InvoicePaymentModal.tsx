import { FormModal } from '@/components/ui/FormModal'
import { InvoicePaymentForm } from '@/features/sales/components/InvoicePaymentForm'
import { t } from '@/config/terminology/default'
import type { Invoice, PaymentStatus } from '@/types/sales'

interface InvoicePaymentModalProps {
  invoice: Invoice | null
  open: boolean
  onClose: () => void
  onSave: (invoiceId: string, paymentStatus: PaymentStatus) => void
}

export function InvoicePaymentModal({ invoice, open, onClose, onSave }: InvoicePaymentModalProps) {
  if (!invoice) return null

  return (
    <FormModal
      open={open}
      title={t('sales.edit.invoice.title')}
      onClose={onClose}
      size="sm"
    >
      <p className="mb-4 text-sm text-muted">
        {invoice.number} — {invoice.partyName}
      </p>
      <InvoicePaymentForm
        initialStatus={invoice.paymentStatus}
        onSubmit={(paymentStatus) => {
          onSave(invoice.id, paymentStatus)
          onClose()
        }}
      />
    </FormModal>
  )
}
