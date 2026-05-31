import { TextLink } from '@/components/ui/TextLink'

interface ProductLinkProps {
  productId: string
  productName: string
}

export function ProductLink({ productId, productName }: ProductLinkProps) {
  return <TextLink to={`/inventory/${productId}`}>{productName}</TextLink>
}
