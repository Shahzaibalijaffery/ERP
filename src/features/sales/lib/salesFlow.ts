import { SALES_ORDER_STATUS } from '@/types/sales'
import type { DeliveryChallan, Invoice, SalesOrder } from '@/types/sales'

export function getOrderChallan(
  orderId: string,
  challans: DeliveryChallan[],
): DeliveryChallan | undefined {
  return challans.find((c) => c.salesOrderId === orderId)
}

export function getChallanInvoice(
  challanId: string,
  invoices: Invoice[],
): Invoice | undefined {
  return invoices.find((i) => i.deliveryChallanId === challanId)
}

export function canCreateDeliveryChallan(
  order: SalesOrder,
  challans: DeliveryChallan[],
): boolean {
  if (order.status === SALES_ORDER_STATUS.cancelled) return false
  return !challans.some((c) => c.salesOrderId === order.id)
}

export function canGenerateInvoice(
  challan: DeliveryChallan,
  invoices: Invoice[],
): boolean {
  if (invoices.some((i) => i.deliveryChallanId === challan.id)) return false
  return challan.lineItems.some((item) => item.deliveredQuantity > 0)
}
