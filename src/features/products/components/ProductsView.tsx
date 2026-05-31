import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { FormError } from '@/components/ui/Form'
import { FormModal } from '@/components/ui/FormModal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Stack } from '@/components/ui/Stack'
import { ProductForm } from '@/features/products/components/ProductForm'
import { ProductList } from '@/features/products/components/ProductList'
import { useProducts } from '@/features/products/hooks/useProducts'
import { t } from '@/config/terminology/default'
import type { Product } from '@/types/product'

export function ProductsView() {
  const { products, isLoading, error, addProduct, editProduct, removeProduct } = useProducts()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  function openAddModal() {
    setEditingProduct(null)
    setModalOpen(true)
  }

  function openEditModal(product: Product) {
    setEditingProduct(product)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditingProduct(null)
  }

  const isEditing = editingProduct !== null

  return (
    <>
      <PageHeader title={t('nav.inventory')} description={t('products.subtitle')} />
      {error && <FormError message={error} />}
      <Stack>
        <div>
          <Button onClick={openAddModal}>{t('products.action.add')}</Button>
        </div>
        <ProductList
          products={products}
          isLoading={isLoading}
          onEdit={openEditModal}
          onDelete={removeProduct}
        />
      </Stack>
      <FormModal
        open={modalOpen}
        title={isEditing ? t('products.edit.formTitle') : t('products.form.title')}
        onClose={closeModal}
        size="md"
      >
        <ProductForm
          key={editingProduct?.id ?? 'new'}
          bare
          initialValues={editingProduct ?? undefined}
          submitLabel={isEditing ? t('products.edit.submit') : t('products.form.submit')}
          resetOnSubmit={!isEditing}
          onComplete={closeModal}
          onSubmit={async (input) => {
            if (editingProduct) {
              await editProduct(editingProduct.id, input)
            } else {
              await addProduct(input)
            }
          }}
        />
      </FormModal>
    </>
  )
}
