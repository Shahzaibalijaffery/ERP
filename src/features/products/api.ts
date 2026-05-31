import type { CreateProductInput, Paginated, Product, UpdateProductInput } from '@/types/product'

const STORAGE_KEY = 'erp-products'

export const seedProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Office Chair Pro',
    sku: 'CHR-001',
    unitPrice: 249,
    taxRate: 10,
    createdAt: '2026-04-01T10:00:00.000Z',
  },
  {
    id: 'prod-2',
    name: 'Standing Desk',
    sku: 'DSK-002',
    unitPrice: 599,
    taxRate: 10,
    createdAt: '2026-04-02T10:00:00.000Z',
  },
  {
    id: 'prod-3',
    name: 'LED Monitor 27"',
    sku: 'MON-003',
    unitPrice: 329,
    taxRate: 10,
    createdAt: '2026-04-03T10:00:00.000Z',
  },
  {
    id: 'prod-4',
    name: 'Wireless Keyboard',
    sku: 'KBD-004',
    unitPrice: 79,
    taxRate: 10,
    createdAt: '2026-04-04T10:00:00.000Z',
  },
  {
    id: 'prod-5',
    name: 'Paper Ream A4',
    sku: 'PAP-005',
    unitPrice: 12,
    taxRate: 5,
    createdAt: '2026-04-05T10:00:00.000Z',
  },
]

function readProducts(): Product[] {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedProducts))
    return seedProducts
  }

  return JSON.parse(stored) as Product[]
}

function writeProducts(products: Product[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
}

function delay<T>(value: T, ms = 200): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms)
  })
}

export function getProductsSync(): Product[] {
  return readProducts()
}

export async function getProducts(): Promise<Paginated<Product>> {
  const data = readProducts().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
  return delay({ data, total: data.length })
}

export async function getProduct(id: string): Promise<Product | null> {
  const product = readProducts().find((item) => item.id === id) ?? null
  return delay(product)
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  const product: Product = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    sku: input.sku.trim(),
    unitPrice: input.unitPrice,
    taxRate: input.taxRate,
    createdAt: new Date().toISOString(),
  }

  const products = readProducts()
  writeProducts([product, ...products])
  return delay(product)
}

export async function updateProduct(id: string, input: UpdateProductInput): Promise<Product | null> {
  const products = readProducts()
  const index = products.findIndex((item) => item.id === id)
  if (index === -1) return delay(null)

  const updated: Product = {
    ...products[index],
    name: input.name.trim(),
    sku: input.sku.trim(),
    unitPrice: input.unitPrice,
    taxRate: input.taxRate,
  }

  products[index] = updated
  writeProducts(products)
  return delay(updated)
}

export async function deleteProduct(id: string): Promise<void> {
  const products = readProducts().filter((item) => item.id !== id)
  writeProducts(products)
  return delay(undefined)
}
