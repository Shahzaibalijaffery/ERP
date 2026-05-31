import type { SelectHTMLAttributes } from 'react'
import { ContentLoader } from '@/components/ui/ContentLoader'
import { Select } from '@/components/ui/Select'
import { TextLink } from '@/components/ui/TextLink'
import { useProducts } from '@/features/products/hooks/useProducts'
import { t } from '@/config/terminology/default'

interface ProductSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
}

export function ProductSelect({
  label = t('products.field.name'),
  error,
  ...props
}: ProductSelectProps) {
  const { products, isLoading } = useProducts()

  if (isLoading) {
    return <ContentLoader />
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <p className="text-sm text-muted">{t('products.list.empty')}</p>
        <TextLink to="/inventory">{t('products.add.link')}</TextLink>
      </div>
    )
  }

  return (
    <Select
      label={label}
      error={error}
      options={products.map((product) => ({
        value: product.id,
        label: `${product.name} (${product.sku})`,
      }))}
      {...props}
    />
  )
}
