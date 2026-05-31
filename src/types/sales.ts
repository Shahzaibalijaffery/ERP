export const QUOTATION_STATUS = {
  draft: 'draft',
  sent: 'sent',
  approved: 'approved',
  rejected: 'rejected',
  converted: 'converted',
} as const

export const SALES_ORDER_STATUS = {
  draft: 'draft',
  confirmed: 'confirmed',
  partially_delivered: 'partially_delivered',
  completed: 'completed',
  cancelled: 'cancelled',
} as const

export const DELIVERY_CHALLAN_STATUS = {
  pending: 'pending',
  partially_delivered: 'partially_delivered',
  delivered: 'delivered',
} as const

export const INVOICE_STATUS = {
  draft: 'draft',
  posted: 'posted',
  cancelled: 'cancelled',
} as const

export const PAYMENT_STATUS = {
  unpaid: 'unpaid',
  partial: 'partial',
  paid: 'paid',
} as const

export type QuotationStatus = (typeof QUOTATION_STATUS)[keyof typeof QUOTATION_STATUS]
export type SalesOrderStatus = (typeof SALES_ORDER_STATUS)[keyof typeof SALES_ORDER_STATUS]
export type DeliveryChallanStatus = (typeof DELIVERY_CHALLAN_STATUS)[keyof typeof DELIVERY_CHALLAN_STATUS]
export type InvoiceStatus = (typeof INVOICE_STATUS)[keyof typeof INVOICE_STATUS]
export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS]

export type SourceType = 'quotation' | 'sales_order' | 'delivery_challan'

export interface SourceRef {
  sourceType: SourceType | null
  sourceId: string | null
  sourceNumber: string | null
}

export interface LineItem {
  id: string
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  discount: number
  taxRate: number
}

export interface DocumentTotals {
  subtotal: number
  discountTotal: number
  taxTotal: number
  total: number
}

export interface Quotation extends SourceRef, DocumentTotals {
  id: string
  number: string
  partyId: string
  partyName: string
  status: QuotationStatus
  lineItems: LineItem[]
  notes: string
  createdAt: string
}

export interface SalesOrder extends SourceRef, DocumentTotals {
  id: string
  number: string
  partyId: string
  partyName: string
  status: SalesOrderStatus
  lineItems: LineItem[]
  createdAt: string
}

export interface DeliveryLineItem extends LineItem {
  orderedQuantity: number
  deliveredQuantity: number
}

export interface DeliveryChallan extends SourceRef, DocumentTotals {
  id: string
  number: string
  partyId: string
  partyName: string
  salesOrderId: string
  salesOrderNumber: string
  status: DeliveryChallanStatus
  lineItems: DeliveryLineItem[]
  createdAt: string
}

export interface Invoice extends SourceRef, DocumentTotals {
  id: string
  number: string
  partyId: string
  partyName: string
  deliveryChallanId: string
  deliveryChallanNumber: string
  status: InvoiceStatus
  paymentStatus: PaymentStatus
  lineItems: LineItem[]
  createdAt: string
}

export type { Product } from '@/types/product'

export interface CreateQuotationInput {
  partyId: string
  partyName: string
  lineItems: Omit<LineItem, 'id'>[]
  notes: string
  discountTotal: number
  status: QuotationStatus
}

export type UpdateQuotationInput = CreateQuotationInput

export type UpdateSalesOrderInput = {
  lineItems: Omit<LineItem, 'id'>[]
  discountTotal: number
}

export interface TimelineEvent {
  id: string
  label: string
  date: string
  completed: boolean
}

export interface SalesDashboardStats {
  totalQuotations: number
  totalSalesOrders: number
  totalInvoices: number
  pendingDeliveries: number
  revenue: number
}

export interface ChartDataPoint {
  label: string
  value: number
}
