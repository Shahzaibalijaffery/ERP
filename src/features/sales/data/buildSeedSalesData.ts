import { calculateTotals } from '@/features/sales/lib/calculateTotals'
import {
  DELIVERY_CHALLAN_STATUS,
  INVOICE_STATUS,
  PAYMENT_STATUS,
  QUOTATION_STATUS,
  SALES_ORDER_STATUS,
} from '@/types/sales'
import type {
  DeliveryChallan,
  DeliveryLineItem,
  Invoice,
  LineItem,
  Quotation,
  SalesOrder,
} from '@/types/sales'
import type { Party } from '@/types/party'
import type { Product } from '@/types/product'

function line(
  id: string,
  product: Product,
  quantity: number,
  discount = 0,
): LineItem {
  return {
    id,
    productId: product.id,
    productName: product.name,
    quantity,
    unitPrice: product.unitPrice,
    discount,
    taxRate: product.taxRate,
  }
}

function toDeliveryItems(items: LineItem[], delivered: number[]): DeliveryLineItem[] {
  return items.map((item, index) => ({
    ...item,
    orderedQuantity: item.quantity,
    deliveredQuantity: delivered[index] ?? 0,
  }))
}

function quotation(
  id: string,
  number: string,
  party: Party,
  status: Quotation['status'],
  items: LineItem[],
  notes: string,
  createdAt: string,
  documentDiscount = 0,
): Quotation {
  const totals = calculateTotals(items, documentDiscount)
  return {
    id,
    number,
    partyId: party.id,
    partyName: party.name,
    status,
    sourceType: null,
    sourceId: null,
    sourceNumber: null,
    lineItems: items,
    notes,
    createdAt,
    ...totals,
  }
}

function salesOrder(
  id: string,
  number: string,
  quotationRef: Quotation,
  status: SalesOrder['status'],
  createdAt: string,
): SalesOrder {
  return {
    id,
    number,
    partyId: quotationRef.partyId,
    partyName: quotationRef.partyName,
    status,
    sourceType: 'quotation',
    sourceId: quotationRef.id,
    sourceNumber: quotationRef.number,
    lineItems: quotationRef.lineItems.map((item) => ({ ...item, id: `so-${item.id}` })),
    subtotal: quotationRef.subtotal,
    discountTotal: quotationRef.discountTotal,
    taxTotal: quotationRef.taxTotal,
    total: quotationRef.total,
    createdAt,
  }
}

function deliveryChallan(
  id: string,
  number: string,
  order: SalesOrder,
  delivered: number[],
  createdAt: string,
): DeliveryChallan {
  const items = toDeliveryItems(order.lineItems, delivered)
  const totals = calculateTotals(items)
  const allDelivered = items.every((i) => i.deliveredQuantity >= i.orderedQuantity)
  const anyDelivered = items.some((i) => i.deliveredQuantity > 0)
  const status = allDelivered
    ? DELIVERY_CHALLAN_STATUS.delivered
    : anyDelivered
      ? DELIVERY_CHALLAN_STATUS.partially_delivered
      : DELIVERY_CHALLAN_STATUS.pending

  return {
    id,
    number,
    partyId: order.partyId,
    partyName: order.partyName,
    salesOrderId: order.id,
    salesOrderNumber: order.number,
    status,
    sourceType: 'sales_order',
    sourceId: order.id,
    sourceNumber: order.number,
    lineItems: items,
    createdAt,
    ...totals,
  }
}

function invoiceDoc(
  id: string,
  number: string,
  challan: DeliveryChallan,
  paymentStatus: Invoice['paymentStatus'],
  createdAt: string,
): Invoice {
  const invoiceItems = challan.lineItems
    .filter((item) => item.deliveredQuantity > 0)
    .map((item) => ({
      ...item,
      id: `inv-${item.id}`,
      quantity: item.deliveredQuantity,
    }))
  const totals = calculateTotals(invoiceItems)

  return {
    id,
    number,
    partyId: challan.partyId,
    partyName: challan.partyName,
    deliveryChallanId: challan.id,
    deliveryChallanNumber: challan.number,
    status: INVOICE_STATUS.posted,
    paymentStatus,
    sourceType: 'delivery_challan',
    sourceId: challan.id,
    sourceNumber: challan.number,
    lineItems: invoiceItems,
    createdAt,
    ...totals,
  }
}

export interface SalesSeedData {
  quotations: Quotation[]
  salesOrders: SalesOrder[]
  deliveryChallans: DeliveryChallan[]
  invoices: Invoice[]
}

/** Build demo sales chains from live party + product catalog records. */
export function buildSeedSalesData(customers: Party[], products: Product[]): SalesSeedData {
  if (customers.length === 0 || products.length === 0) {
    return { quotations: [], salesOrders: [], deliveryChallans: [], invoices: [] }
  }

  const p = (index: number) => products[index % products.length]
  const c = (index: number) => customers[index % customers.length]

  const qt1Items = [line('li-1', p(0), 10), line('li-2', p(2), 5, 50)]
  const qt2Items = [line('li-3', p(1), 3)]
  const qt3Items = [line('li-4', p(3), 15)]
  const qt4Items = [line('li-5', p(0), 8)]
  const qt5Items = [line('li-6', p(2), 2), line('li-7', p(1), 1)]

  const qt1 = quotation(
    'qt-1',
    'QT-2026-001',
    c(0),
    QUOTATION_STATUS.converted,
    qt1Items,
    'Bulk order for new office',
    '2026-05-01T09:00:00.000Z',
  )
  const qt2 = quotation(
    'qt-2',
    'QT-2026-002',
    c(1),
    QUOTATION_STATUS.converted,
    qt2Items,
    '',
    '2026-05-15T11:30:00.000Z',
  )
  const qt3 = quotation(
    'qt-3',
    'QT-2026-003',
    c(2),
    QUOTATION_STATUS.approved,
    qt3Items,
    'Office equipment refresh',
    '2026-05-18T08:00:00.000Z',
  )
  const qt4 = quotation(
    'qt-4',
    'QT-2026-004',
    c(3),
    QUOTATION_STATUS.sent,
    qt4Items,
    'Conference room setup',
    '2026-05-20T10:00:00.000Z',
  )
  const qt5 = quotation(
    'qt-5',
    'QT-2026-005',
    c(0),
    QUOTATION_STATUS.draft,
    qt5Items,
    'Executive suite',
    '2026-05-25T14:00:00.000Z',
  )

  const quotations = [qt1, qt2, qt3, qt4, qt5]

  const so1 = salesOrder('so-1', 'SO-2026-001', qt1, SALES_ORDER_STATUS.partially_delivered, '2026-05-02T10:00:00.000Z')
  const so2 = salesOrder('so-2', 'SO-2026-002', qt2, SALES_ORDER_STATUS.completed, '2026-05-16T09:00:00.000Z')

  const salesOrders = [so1, so2]

  const deliveryChallans = [
    deliveryChallan('dc-1', 'DC-2026-001', so1, [6, 0], '2026-05-10T14:00:00.000Z'),
    deliveryChallan('dc-2', 'DC-2026-002', so2, [3], '2026-05-17T15:00:00.000Z'),
  ]

  const invoices = [
    invoiceDoc('inv-1', 'INV-2026-001', deliveryChallans[0], PAYMENT_STATUS.partial, '2026-05-12T09:00:00.000Z'),
    invoiceDoc('inv-2', 'INV-2026-002', deliveryChallans[1], PAYMENT_STATUS.paid, '2026-05-18T10:00:00.000Z'),
  ]

  return { quotations, salesOrders, deliveryChallans, invoices }
}

export const mockRevenueChart = [
  { label: 'Jan', value: 12000 },
  { label: 'Feb', value: 18500 },
  { label: 'Mar', value: 15200 },
  { label: 'Apr', value: 22100 },
  { label: 'May', value: 19800 },
  { label: 'Jun', value: 24500 },
]

export const mockOrdersChart = [
  { label: 'Jan', value: 8 },
  { label: 'Feb', value: 12 },
  { label: 'Mar', value: 10 },
  { label: 'Apr', value: 15 },
  { label: 'May', value: 11 },
  { label: 'Jun', value: 14 },
]
