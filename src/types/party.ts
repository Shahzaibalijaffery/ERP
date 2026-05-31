export const PARTY_KIND = {
  customer: 'customer',
  supplier: 'supplier',
} as const

export type PartyKind = (typeof PARTY_KIND)[keyof typeof PARTY_KIND]

export interface Party {
  id: string
  name: string
  email: string
  kind: PartyKind
  createdAt: string
}

export interface CreatePartyInput {
  name: string
  email: string
  kind: PartyKind
}

export type UpdatePartyInput = CreatePartyInput

export interface Paginated<T> {
  data: T[]
  total: number
}
