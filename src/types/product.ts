export interface Product {
  id: string
  name: string
  sku: string
  unitPrice: number
  taxRate: number
  createdAt: string
}

export interface CreateProductInput {
  name: string
  sku: string
  unitPrice: number
  taxRate: number
}

export type UpdateProductInput = CreateProductInput

export interface Paginated<T> {
  data: T[]
  total: number
}
