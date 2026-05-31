import { create } from 'zustand'
import {
  convertQuotationToOrderRecord,
  createDeliveryChallanRecord,
  createInvoiceFromChallanRecord,
  createQuotationRecord,
  readSalesData,
  updateDeliveryChallanRecord,
  updateInvoicePaymentRecord,
  updateQuotationRecord,
  updateQuotationStatusRecord,
  updateSalesOrderRecord,
  writeSalesData,
} from '@/features/sales/api'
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
} from '@/types/sales'

const initial = readSalesData()

function syncStore(data: ReturnType<typeof readSalesData>) {
  writeSalesData(data)
  return {
    quotations: data.quotations,
    salesOrders: data.salesOrders,
    deliveryChallans: data.deliveryChallans,
    invoices: data.invoices,
  }
}

interface SalesState {
  quotations: Quotation[]
  salesOrders: SalesOrder[]
  deliveryChallans: DeliveryChallan[]
  invoices: Invoice[]
  createQuotation: (input: CreateQuotationInput) => Quotation
  updateQuotation: (id: string, input: UpdateQuotationInput) => Quotation | null
  updateQuotationStatus: (id: string, status: Quotation['status']) => Quotation | null
  convertQuotationToOrder: (quotationId: string) => SalesOrder | null
  updateSalesOrder: (id: string, input: UpdateSalesOrderInput) => SalesOrder | null
  createDeliveryChallan: (salesOrderId: string, items: DeliveryLineItem[]) => DeliveryChallan | null
  updateDeliveryChallan: (id: string, items: DeliveryLineItem[]) => DeliveryChallan | null
  createInvoiceFromChallan: (challanId: string) => Invoice | null
  updateInvoicePayment: (id: string, paymentStatus: PaymentStatus) => Invoice | null
  getQuotation: (id: string) => Quotation | undefined
  getSalesOrder: (id: string) => SalesOrder | undefined
  getDeliveryChallan: (id: string) => DeliveryChallan | undefined
  getInvoice: (id: string) => Invoice | undefined
}

export const useSalesStore = create<SalesState>((set, get) => ({
  quotations: initial.quotations,
  salesOrders: initial.salesOrders,
  deliveryChallans: initial.deliveryChallans,
  invoices: initial.invoices,

  createQuotation: (input) => {
    const { data, quotation } = createQuotationRecord(readSalesData(), input)
    set(syncStore(data))
    return quotation
  },

  updateQuotation: (id, input) => {
    const { data, quotation } = updateQuotationRecord(readSalesData(), id, input)
    if (!quotation) return null
    set(syncStore(data))
    return quotation
  },

  updateQuotationStatus: (id, status) => {
    const { data, quotation } = updateQuotationStatusRecord(readSalesData(), id, status)
    if (!quotation) return null
    set(syncStore(data))
    return quotation
  },

  convertQuotationToOrder: (quotationId) => {
    const { data, order } = convertQuotationToOrderRecord(readSalesData(), quotationId)
    if (!order) return null
    set(syncStore(data))
    return order
  },

  updateSalesOrder: (id, input) => {
    const { data, order } = updateSalesOrderRecord(readSalesData(), id, input)
    if (!order) return null
    set(syncStore(data))
    return order
  },

  createDeliveryChallan: (salesOrderId, items) => {
    const { data, challan } = createDeliveryChallanRecord(readSalesData(), salesOrderId, items)
    if (!challan) return null
    set(syncStore(data))
    return challan
  },

  updateDeliveryChallan: (id, items) => {
    const { data, challan } = updateDeliveryChallanRecord(readSalesData(), id, items)
    if (!challan) return null
    set(syncStore(data))
    return challan
  },

  createInvoiceFromChallan: (challanId) => {
    const { data, invoice } = createInvoiceFromChallanRecord(readSalesData(), challanId)
    if (!invoice) return null
    set(syncStore(data))
    return invoice
  },

  updateInvoicePayment: (id, paymentStatus) => {
    const { data, invoice } = updateInvoicePaymentRecord(readSalesData(), id, paymentStatus)
    if (!invoice) return null
    set(syncStore(data))
    return invoice
  },

  getQuotation: (id) => get().quotations.find((q) => q.id === id),
  getSalesOrder: (id) => get().salesOrders.find((o) => o.id === id),
  getDeliveryChallan: (id) => get().deliveryChallans.find((c) => c.id === id),
  getInvoice: (id) => get().invoices.find((i) => i.id === id),
}))
