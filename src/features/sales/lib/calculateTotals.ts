import type { DocumentTotals, LineItem } from '@/types/sales'

export function calculateLineTotal(item: LineItem): number {
  const base = item.quantity * item.unitPrice
  const afterDiscount = base - item.discount
  const tax = afterDiscount * (item.taxRate / 100)
  return afterDiscount + tax
}

export function calculateTotals(
  lineItems: LineItem[],
  documentDiscount = 0,
): DocumentTotals {
  const subtotal = lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  )
  const lineDiscount = lineItems.reduce((sum, item) => sum + item.discount, 0)
  const discountTotal = lineDiscount + documentDiscount
  const taxable = lineItems.reduce((sum, item) => {
    const base = item.quantity * item.unitPrice - item.discount
    return sum + base * (item.taxRate / 100)
  }, 0)
  const taxTotal = taxable
  const total = subtotal - discountTotal + taxTotal

  return {
    subtotal,
    discountTotal,
    taxTotal,
    total: Math.max(0, total),
  }
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}
