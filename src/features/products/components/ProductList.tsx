import { useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { TableRowActions } from '@/components/ui/TableRowActions'
import { TextLink } from '@/components/ui/TextLink'
import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import { t } from '@/config/terminology/default'
import type { Product } from '@/types/product'

interface ProductListProps {
  products: Product[]
  isLoading: boolean
  onEdit: (product: Product) => void
  onDelete: (id: string) => Promise<void>
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString()
}

export function ProductList({ products, isLoading, onEdit, onDelete }: ProductListProps) {
  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: t('products.field.name'),
        render: (product: Product) => (
          <TextLink to={`/inventory/${product.id}`}>{product.name}</TextLink>
        ),
      },
      {
        key: 'sku',
        header: t('products.field.sku'),
        render: (product: Product) => product.sku,
      },
      {
        key: 'unitPrice',
        header: t('products.field.unitPrice'),
        render: (product: Product) => formatCurrency(product.unitPrice),
      },
      {
        key: 'taxRate',
        header: t('products.field.taxRate'),
        render: (product: Product) => `${product.taxRate}%`,
      },
      {
        key: 'createdAt',
        header: t('products.field.created'),
        render: (product: Product) => formatDate(product.createdAt),
      },
      {
        key: 'actions',
        header: t('products.field.actions'),
        render: (product: Product) => (
          <TableRowActions
            onEdit={() => onEdit(product)}
            onDelete={() => void onDelete(product.id)}
            deleteLabel={t('products.action.delete')}
          />
        ),
      },
    ],
    [onEdit, onDelete],
  )

  return (
    <Card title={t('products.list.title')}>
      <DataTable
        columns={columns}
        data={products}
        isLoading={isLoading}
        emptyMessage={t('products.list.empty')}
        getRowKey={(product) => product.id}
      />
    </Card>
  )
}
