import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { PriceSummaryCard } from '@/components/ui/PriceSummaryCard'
import { calculateTotals } from '@/features/sales/lib/calculateTotals'
import type { DeliveryLineItem } from '@/types/sales'

interface DeliveryChallanItemsFormProps {
  initialItems: DeliveryLineItem[]
  onSubmit: (items: DeliveryLineItem[]) => void
  submitLabel?: string
}

export function DeliveryChallanItemsForm({
  initialItems,
  onSubmit,
  submitLabel = 'Save challan',
}: DeliveryChallanItemsFormProps) {
  const [items, setItems] = useState<DeliveryLineItem[]>(initialItems)
  const totals = useMemo(() => calculateTotals(items), [items])

  function updateDeliveredQty(index: number, qty: number) {
    setItems((current) =>
      current.map((item, i) =>
        i === index
          ? { ...item, deliveredQuantity: Math.min(Math.max(0, qty), item.orderedQuantity) }
          : item,
      ),
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-panel">
              <th className="px-3 py-2 font-medium text-muted">Product</th>
              <th className="px-3 py-2 font-medium text-muted">Ordered</th>
              <th className="px-3 py-2 font-medium text-muted">Delivered</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id} className="border-b border-border">
                <td className="px-3 py-2 text-foreground">{item.productName}</td>
                <td className="px-3 py-2 text-foreground">{item.orderedQuantity}</td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={0}
                    max={item.orderedQuantity}
                    value={item.deliveredQuantity}
                    onChange={(e) => updateDeliveredQty(index, Number(e.target.value))}
                    className="w-24 rounded-md border border-border bg-panel px-2 py-1.5 text-sm"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PriceSummaryCard totals={totals} />
      <Button onClick={() => onSubmit(items)}>{submitLabel}</Button>
    </div>
  )
}
