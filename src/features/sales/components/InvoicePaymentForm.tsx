import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { PAYMENT_STATUS } from '@/types/sales'
import type { PaymentStatus } from '@/types/sales'

interface InvoicePaymentFormProps {
  initialStatus: PaymentStatus
  onSubmit: (status: PaymentStatus) => void
}

interface PaymentFormValues {
  paymentStatus: PaymentStatus
}

export function InvoicePaymentForm({ initialStatus, onSubmit }: InvoicePaymentFormProps) {
  const { register, handleSubmit } = useForm<PaymentFormValues>({
    defaultValues: { paymentStatus: initialStatus },
  })

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(values.paymentStatus))}
      className="flex flex-col gap-4"
    >
      <div>
        <label htmlFor="paymentStatus" className="mb-1 block text-sm font-medium text-muted">
          Payment status
        </label>
        <select
          id="paymentStatus"
          className="w-full max-w-xs rounded-md border border-border bg-panel px-3 py-2 text-sm"
          {...register('paymentStatus')}
        >
          {Object.values(PAYMENT_STATUS).map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit">Save payment status</Button>
    </form>
  )
}
