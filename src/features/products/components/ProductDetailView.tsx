import { Card } from '@/components/ui/Card'
import { DetailField, DetailGrid } from '@/components/ui/DetailGrid'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageLoader } from '@/components/ui/PageLoader'
import { Stack } from '@/components/ui/Stack'
import { TextLink } from '@/components/ui/TextLink'
import { ProductSalesUsage } from '@/features/products/components/ProductSalesUsage'
import { useProduct } from '@/features/products/hooks/useProduct'
import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import { t } from '@/config/terminology/default'

interface ProductDetailViewProps {
  productId: string
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString()
}

export function ProductDetailView({ productId }: ProductDetailViewProps) {
  const { product, isLoading, error } = useProduct(productId)

  if (isLoading) {
    return <PageLoader />
  }

  if (error || !product) {
    return (
      <Stack>
        <PageHeader title={t('products.detail.notFound')} />
        <TextLink to="/inventory">{t('products.back.list')}</TextLink>
      </Stack>
    )
  }

  return (
    <Stack>
      <PageHeader title={product.name} description={t('products.detail.subtitle')} />
      <TextLink to="/inventory">{t('products.back.list')}</TextLink>
      <Card title={t('products.detail.title')}>
        <DetailGrid>
          <DetailField label={t('products.field.sku')}>{product.sku}</DetailField>
          <DetailField label={t('products.field.unitPrice')}>
            {formatCurrency(product.unitPrice)}
          </DetailField>
          <DetailField label={t('products.field.taxRate')}>{product.taxRate}%</DetailField>
          <DetailField label={t('products.field.created')}>
            {formatDate(product.createdAt)}
          </DetailField>
        </DetailGrid>
      </Card>
      <ProductSalesUsage productId={product.id} />
    </Stack>
  )
}
