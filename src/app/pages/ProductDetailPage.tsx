import { useParams } from 'react-router-dom'
import { ProductDetailView } from '@/features/products/components/ProductDetailView'

export function ProductDetailPage() {
  const { productId } = useParams()
  return <ProductDetailView productId={productId ?? ''} />
}
