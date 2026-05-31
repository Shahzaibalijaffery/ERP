import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import type { DocumentTotals } from '@/types/sales'

interface PriceSummaryCardProps {
  totals: DocumentTotals
  title?: string
}

export function PriceSummaryCard({ totals, title }: PriceSummaryCardProps) {
  return (
    <div className="rounded-lg border border-border bg-panel p-4">
      {title && <h3 className="mb-3 text-sm font-semibold text-foreground">{title}</h3>}
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd className="text-foreground">{formatCurrency(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Discount</dt>
          <dd className="text-foreground">-{formatCurrency(totals.discountTotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Tax</dt>
          <dd className="text-foreground">{formatCurrency(totals.taxTotal)}</dd>
        </div>
        <div className="flex justify-between border-t border-border pt-2 font-semibold">
          <dt className="text-foreground">Total</dt>
          <dd className="text-foreground">{formatCurrency(totals.total)}</dd>
        </div>
      </dl>
    </div>
  )
}
