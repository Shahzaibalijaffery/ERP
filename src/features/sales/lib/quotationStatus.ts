import { QUOTATION_STATUS } from '@/types/sales'
import type { QuotationStatus } from '@/types/sales'

export const EDITABLE_QUOTATION_STATUSES = [
  QUOTATION_STATUS.draft,
  QUOTATION_STATUS.sent,
  QUOTATION_STATUS.approved,
  QUOTATION_STATUS.rejected,
] as const satisfies readonly QuotationStatus[]

export type EditableQuotationStatus = (typeof EDITABLE_QUOTATION_STATUSES)[number]

export function isEditableQuotationStatus(status: string): status is EditableQuotationStatus {
  return EDITABLE_QUOTATION_STATUSES.includes(status as EditableQuotationStatus)
}

export function canConvertQuotation(status: QuotationStatus): boolean {
  return status === QUOTATION_STATUS.approved || status === QUOTATION_STATUS.sent
}
