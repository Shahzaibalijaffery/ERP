import type { TraceLink } from '@/components/ui/DocumentTrace'
import type { DeliveryChallan, Invoice, Quotation, SalesOrder } from '@/types/sales'

export function buildOrderTrace(
  order: SalesOrder,
  quotation?: Quotation,
  challan?: DeliveryChallan,
  invoice?: Invoice,
): TraceLink[] {
  const links: TraceLink[] = []
  if (quotation) links.push({ label: quotation.number })
  links.push({ label: order.number })
  if (challan) links.push({ label: challan.number, href: `/sales/delivery-challans/${challan.id}` })
  if (invoice) links.push({ label: invoice.number, href: `/sales/invoices/${invoice.id}` })
  return links
}

export function buildChallanTrace(
  challan: DeliveryChallan,
  order?: SalesOrder,
  invoice?: Invoice,
): TraceLink[] {
  const links: TraceLink[] = []
  if (order) links.push({ label: order.number, href: `/sales/orders/${order.id}` })
  links.push({ label: challan.number })
  if (invoice) links.push({ label: invoice.number, href: `/sales/invoices/${invoice.id}` })
  return links
}

export function buildInvoiceTrace(
  invoice: Invoice,
  challan?: DeliveryChallan,
  order?: SalesOrder,
  quotation?: Quotation,
): TraceLink[] {
  const links: TraceLink[] = []
  if (quotation) links.push({ label: quotation.number })
  if (order) links.push({ label: order.number, href: `/sales/orders/${order.id}` })
  if (challan) links.push({ label: challan.number, href: `/sales/delivery-challans/${challan.id}` })
  links.push({ label: invoice.number })
  return links
}
