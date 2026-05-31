import { useCallback, useEffect, useState } from 'react'
import { getProduct } from '@/features/products/api'
import type { Product } from '@/types/product'

interface UseProductResult {
  product: Product | null
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useProduct(id: string): UseProductResult {
  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    if (!id) {
      setProduct(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      setProduct(await getProduct(id))
    } catch {
      setError('Could not load product. Try again.')
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    void refetch()
  }, [refetch])

  return { product, isLoading, error, refetch }
}
