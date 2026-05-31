import {
  DELIVERY_CHALLAN_STATUS,
  INVOICE_STATUS,
  QUOTATION_STATUS,
  SALES_ORDER_STATUS,
} from '@/types/sales'
import type { DeliveryChallan, Invoice, Quotation, SalesOrder } from '@/types/sales'

export function canEditQuotation(quotation: Quotation): boolean {
  return quotation.status !== QUOTATION_STATUS.converted
}

export function canEditSalesOrder(order: SalesOrder, challans: DeliveryChallan[]): boolean {
  if (order.status === SALES_ORDER_STATUS.completed) return false
  if (order.status === SALES_ORDER_STATUS.cancelled) return false
  return !challans.some((c) => c.salesOrderId === order.id)
}

export function canEditDeliveryChallan(challan: DeliveryChallan, invoices: Invoice[]): boolean {
  if (challan.status === DELIVERY_CHALLAN_STATUS.delivered) return false
  return !invoices.some((i) => i.deliveryChallanId === challan.id)
}

export function canEditInvoicePayment(invoice: Invoice): boolean {
  return invoice.status === INVOICE_STATUS.posted
}

export function getDocumentDiscount(
  discountTotal: number,
  lineItems: { discount: number }[],
): number {
  const lineDiscount = lineItems.reduce((sum, item) => sum + item.discount, 0)
  return Math.max(0, discountTotal - lineDiscount)
}
