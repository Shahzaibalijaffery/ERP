import { useCallback, useEffect, useState } from 'react'
import { createProduct, deleteProduct, getProducts, updateProduct } from '@/features/products/api'
import type { CreateProductInput, Product, UpdateProductInput } from '@/types/product'

interface UseProductsResult {
  products: Product[]
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
  addProduct: (input: CreateProductInput) => Promise<void>
  editProduct: (id: string, input: UpdateProductInput) => Promise<void>
  removeProduct: (id: string) => Promise<void>
}

export function useProducts(): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await getProducts()
      setProducts(result.data)
    } catch {
      setError('Could not load products. Try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refetch()
  }, [refetch])

  const addProduct = useCallback(
    async (input: CreateProductInput) => {
      setError(null)
      try {
        await createProduct(input)
        await refetch()
      } catch {
        setError('Could not save product. Try again.')
        throw new Error('create failed')
      }
    },
    [refetch],
  )

  const editProduct = useCallback(
    async (id: string, input: UpdateProductInput) => {
      setError(null)
      try {
        await updateProduct(id, input)
        await refetch()
      } catch {
        setError('Could not save product. Try again.')
        throw new Error('update failed')
      }
    },
    [refetch],
  )

  const removeProduct = useCallback(
    async (id: string) => {
      setError(null)
      try {
        await deleteProduct(id)
        await refetch()
      } catch {
        setError('Could not delete product. Try again.')
      }
    },
    [refetch],
  )

  return { products, isLoading, error, refetch, addProduct, editProduct, removeProduct }
}
