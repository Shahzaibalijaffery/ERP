import { getCustomers } from '@/features/parties/api'
import { getProductsSync } from '@/features/products/api'
import { buildSeedSalesData } from '@/features/sales/data/buildSeedSalesData'
import { calculateTotals } from '@/features/sales/lib/calculateTotals'
import { isEditableQuotationStatus, canConvertQuotation } from '@/features/sales/lib/quotationStatus'
import type {
  CreateQuotationInput,
  DeliveryChallan,
  DeliveryLineItem,
  Invoice,
  PaymentStatus,
  Quotation,
  SalesOrder,
  UpdateQuotationInput,
  UpdateSalesOrderInput,
  LineItem,
} from '@/types/sales'
import {
  DELIVERY_CHALLAN_STATUS,
  INVOICE_STATUS,
  PAYMENT_STATUS,
  QUOTATION_STATUS,
  SALES_ORDER_STATUS,
} from '@/types/sales'

const STORAGE_KEY = 'erp-sales'

export interface SalesCounters {
  quotation: number
  order: number
  challan: number
  invoice: number
}

export interface SalesData {
  quotations: Quotation[]
  salesOrders: SalesOrder[]
  deliveryChallans: DeliveryChallan[]
  invoices: Invoice[]
  counters: SalesCounters
}

function emptySalesData(): SalesData {
  return {
    quotations: [],
    salesOrders: [],
    deliveryChallans: [],
    invoices: [],
    counters: { quotation: 1, order: 1, challan: 1, invoice: 1 },
  }
}

function seedSalesData(): SalesData {
  const customers = getCustomers()
  const products = getProductsSync()
  const seed = buildSeedSalesData(customers, products)

  return {
    ...seed,
    counters: {
      quotation: seed.quotations.length + 1,
      order: seed.salesOrders.length + 1,
      challan: seed.deliveryChallans.length + 1,
      invoice: seed.invoices.length + 1,
    },
  }
}

export function readSalesData(): SalesData {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    const data = seedSalesData()
    writeSalesData(data)
    return data
  }

  return JSON.parse(stored) as SalesData
}

export function writeSalesData(data: SalesData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function createQuotationRecord(
  data: SalesData,
  input: CreateQuotationInput,
): { data: SalesData; quotation: Quotation } {
  const lineItems = input.lineItems.map((item, index) => ({
    ...item,
    id: `li-new-${Date.now()}-${index}`,
  }))
  const totals = calculateTotals(lineItems, input.discountTotal)

  const quotation: Quotation = {
    id: `qt-${Date.now()}`,
    number: `QT-2026-${String(data.counters.quotation).padStart(3, '0')}`,
    partyId: input.partyId,
    partyName: input.partyName,
    status: isEditableQuotationStatus(input.status) ? input.status : QUOTATION_STATUS.draft,
    sourceType: null,
    sourceId: null,
    sourceNumber: null,
    lineItems,
    notes: input.notes,
    createdAt: new Date().toISOString(),
    ...totals,
  }

  return {
    quotation,
    data: {
      ...data,
      quotations: [quotation, ...data.quotations],
      counters: { ...data.counters, quotation: data.counters.quotation + 1 },
    },
  }
}

export function convertQuotationToOrderRecord(
  data: SalesData,
  quotationId: string,
): { data: SalesData; order: SalesOrder | null } {
  const quotation = data.quotations.find((q) => q.id === quotationId)
  if (!quotation || quotation.status === QUOTATION_STATUS.converted) {
    return { data, order: null }
  }
  if (!canConvertQuotation(quotation.status)) {
    return { data, order: null }
  }
  if (data.salesOrders.some((o) => o.sourceId === quotationId)) {
    return { data, order: null }
  }

  const order: SalesOrder = {
    id: `so-${Date.now()}`,
    number: `SO-2026-${String(data.counters.order).padStart(3, '0')}`,
    partyId: quotation.partyId,
    partyName: quotation.partyName,
    status: SALES_ORDER_STATUS.confirmed,
    sourceType: 'quotation',
    sourceId: quotation.id,
    sourceNumber: quotation.number,
    lineItems: quotation.lineItems.map((item) => ({ ...item, id: `so-${item.id}` })),
    subtotal: quotation.subtotal,
    discountTotal: quotation.discountTotal,
    taxTotal: quotation.taxTotal,
    total: quotation.total,
    createdAt: new Date().toISOString(),
  }

  return {
    order,
    data: {
      ...data,
      quotations: data.quotations.map((q) =>
        q.id === quotationId ? { ...q, status: QUOTATION_STATUS.converted } : q,
      ),
      salesOrders: [order, ...data.salesOrders],
      counters: { ...data.counters, order: data.counters.order + 1 },
    },
  }
}

export function createDeliveryChallanRecord(
  data: SalesData,
  salesOrderId: string,
  items: DeliveryLineItem[],
): { data: SalesData; challan: DeliveryChallan | null } {
  const order = data.salesOrders.find((o) => o.id === salesOrderId)
  if (!order) return { data, challan: null }
  if (data.deliveryChallans.some((c) => c.salesOrderId === salesOrderId)) {
    return { data, challan: null }
  }

  const anyDelivered = items.some((i) => i.deliveredQuantity > 0)
  if (!anyDelivered) return { data, challan: null }

  const totals = calculateTotals(items)
  const allDelivered = items.every((i) => i.deliveredQuantity >= i.orderedQuantity)
  const status = allDelivered
    ? DELIVERY_CHALLAN_STATUS.delivered
    : anyDelivered
      ? DELIVERY_CHALLAN_STATUS.partially_delivered
      : DELIVERY_CHALLAN_STATUS.pending

  const challan: DeliveryChallan = {
    id: `dc-${Date.now()}`,
    number: `DC-2026-${String(data.counters.challan).padStart(3, '0')}`,
    partyId: order.partyId,
    partyName: order.partyName,
    salesOrderId: order.id,
    salesOrderNumber: order.number,
    status,
    sourceType: 'sales_order',
    sourceId: order.id,
    sourceNumber: order.number,
    lineItems: items,
    createdAt: new Date().toISOString(),
    ...totals,
  }

  return {
    challan,
    data: {
      ...data,
      deliveryChallans: [challan, ...data.deliveryChallans],
      salesOrders: data.salesOrders.map((o) =>
        o.id === salesOrderId
          ? {
              ...o,
              status: allDelivered
                ? SALES_ORDER_STATUS.completed
                : SALES_ORDER_STATUS.partially_delivered,
            }
          : o,
      ),
      counters: { ...data.counters, challan: data.counters.challan + 1 },
    },
  }
}

export function createInvoiceFromChallanRecord(
  data: SalesData,
  challanId: string,
): { data: SalesData; invoice: Invoice | null } {
  const challan = data.deliveryChallans.find((c) => c.id === challanId)
  if (!challan) return { data, invoice: null }
  if (data.invoices.some((i) => i.deliveryChallanId === challanId)) {
    return { data, invoice: null }
  }

  const invoiceItems = challan.lineItems
    .filter((item) => item.deliveredQuantity > 0)
    .map((item) => ({
      ...item,
      id: `inv-${item.id}`,
      quantity: item.deliveredQuantity,
    }))

  if (invoiceItems.length === 0) return { data, invoice: null }

  const totals = calculateTotals(invoiceItems)
  const invoice: Invoice = {
    id: `inv-${Date.now()}`,
    number: `INV-2026-${String(data.counters.invoice).padStart(3, '0')}`,
    partyId: challan.partyId,
    partyName: challan.partyName,
    deliveryChallanId: challan.id,
    deliveryChallanNumber: challan.number,
    status: INVOICE_STATUS.posted,
    paymentStatus: PAYMENT_STATUS.unpaid,
    sourceType: 'delivery_challan',
    sourceId: challan.id,
    sourceNumber: challan.number,
    lineItems: invoiceItems,
    createdAt: new Date().toISOString(),
    ...totals,
  }

  return {
    invoice,
    data: {
      ...data,
      invoices: [invoice, ...data.invoices],
      counters: { ...data.counters, invoice: data.counters.invoice + 1 },
    },
  }
}

/** Rebuild seed from current parties + products (e.g. after clearing sales storage). */
export function resetSalesFromCatalog(): SalesData {
  const data = seedSalesData()
  writeSalesData(data)
  return data
}

function mapLineItems(items: Omit<LineItem, 'id'>[], prefix: string) {
  return items.map((item, index) => ({
    ...item,
    id: `${prefix}-${Date.now()}-${index}`,
  }))
}

export function updateQuotationRecord(
  data: SalesData,
  id: string,
  input: UpdateQuotationInput,
): { data: SalesData; quotation: Quotation | null } {
  const existing = data.quotations.find((q) => q.id === id)
  if (!existing || existing.status === QUOTATION_STATUS.converted) {
    return { data, quotation: null }
  }

  const lineItems = mapLineItems(input.lineItems, 'li-edit')
  const totals = calculateTotals(lineItems, input.discountTotal)
  const updated: Quotation = {
    ...existing,
    partyId: input.partyId,
    partyName: input.partyName,
    lineItems,
    notes: input.notes,
    status: isEditableQuotationStatus(input.status) ? input.status : existing.status,
    ...totals,
  }

  return {
    quotation: updated,
    data: {
      ...data,
      quotations: data.quotations.map((q) => (q.id === id ? updated : q)),
    },
  }
}

export function updateQuotationStatusRecord(
  data: SalesData,
  id: string,
  status: Quotation['status'],
): { data: SalesData; quotation: Quotation | null } {
  const existing = data.quotations.find((q) => q.id === id)
  if (!existing || existing.status === QUOTATION_STATUS.converted) {
    return { data, quotation: null }
  }
  if (!isEditableQuotationStatus(status)) {
    return { data, quotation: null }
  }

  const updated: Quotation = { ...existing, status }
  return {
    quotation: updated,
    data: {
      ...data,
      quotations: data.quotations.map((q) => (q.id === id ? updated : q)),
    },
  }
}

export function updateSalesOrderRecord(
  data: SalesData,
  id: string,
  input: UpdateSalesOrderInput,
): { data: SalesData; order: SalesOrder | null } {
  const existing = data.salesOrders.find((o) => o.id === id)
  if (!existing) return { data, order: null }
  if (existing.status === SALES_ORDER_STATUS.completed) return { data, order: null }
  if (existing.status === SALES_ORDER_STATUS.cancelled) return { data, order: null }
  if (data.deliveryChallans.some((c) => c.salesOrderId === id)) return { data, order: null }

  const lineItems = mapLineItems(input.lineItems, 'li-so-edit')
  const totals = calculateTotals(lineItems, input.discountTotal)
  const updated: SalesOrder = { ...existing, lineItems, ...totals }

  return {
    order: updated,
    data: {
      ...data,
      salesOrders: data.salesOrders.map((o) => (o.id === id ? updated : o)),
    },
  }
}

export function updateDeliveryChallanRecord(
  data: SalesData,
  id: string,
  items: DeliveryLineItem[],
): { data: SalesData; challan: DeliveryChallan | null } {
  const existing = data.deliveryChallans.find((c) => c.id === id)
  if (!existing) return { data, challan: null }
  if (existing.status === DELIVERY_CHALLAN_STATUS.delivered) return { data, challan: null }
  if (data.invoices.some((i) => i.deliveryChallanId === id)) return { data, challan: null }

  const totals = calculateTotals(items)
  const allDelivered = items.every((i) => i.deliveredQuantity >= i.orderedQuantity)
  const anyDelivered = items.some((i) => i.deliveredQuantity > 0)
  const status = allDelivered
    ? DELIVERY_CHALLAN_STATUS.delivered
    : anyDelivered
      ? DELIVERY_CHALLAN_STATUS.partially_delivered
      : DELIVERY_CHALLAN_STATUS.pending

  const updated: DeliveryChallan = { ...existing, lineItems: items, status, ...totals }

  return {
    challan: updated,
    data: {
      ...data,
      deliveryChallans: data.deliveryChallans.map((c) => (c.id === id ? updated : c)),
      salesOrders: data.salesOrders.map((o) =>
        o.id === existing.salesOrderId
          ? {
              ...o,
              status: allDelivered
                ? SALES_ORDER_STATUS.completed
                : SALES_ORDER_STATUS.partially_delivered,
            }
          : o,
      ),
    },
  }
}

export function updateInvoicePaymentRecord(
  data: SalesData,
  id: string,
  paymentStatus: PaymentStatus,
): { data: SalesData; invoice: Invoice | null } {
  const existing = data.invoices.find((i) => i.id === id)
  if (!existing || existing.status !== INVOICE_STATUS.posted) {
    return { data, invoice: null }
  }

  const updated: Invoice = { ...existing, paymentStatus }
  return {
    invoice: updated,
    data: {
      ...data,
      invoices: data.invoices.map((i) => (i.id === id ? updated : i)),
    },
  }
}

export { emptySalesData }
