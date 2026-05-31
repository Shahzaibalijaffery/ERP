import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Form, FormError } from '@/components/ui/Form'
import { Input } from '@/components/ui/Input'
import { t } from '@/config/terminology/default'
import type { CreateProductInput, Product } from '@/types/product'

interface ProductFormProps {
  onSubmit: (input: CreateProductInput) => Promise<void>
  initialValues?: Product
  title?: string
  submitLabel?: string
  resetOnSubmit?: boolean
  bare?: boolean
  onComplete?: () => void
}

export function ProductForm({
  onSubmit,
  initialValues,
  title = t('products.form.title'),
  submitLabel = t('products.form.submit'),
  resetOnSubmit = true,
  bare = false,
  onComplete,
}: ProductFormProps) {
  const [name, setName] = useState(initialValues?.name ?? '')
  const [sku, setSku] = useState(initialValues?.sku ?? '')
  const [unitPrice, setUnitPrice] = useState(String(initialValues?.unitPrice ?? ''))
  const [taxRate, setTaxRate] = useState(String(initialValues?.taxRate ?? '10'))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setName(initialValues?.name ?? '')
    setSku(initialValues?.sku ?? '')
    setUnitPrice(initialValues?.unitPrice != null ? String(initialValues.unitPrice) : '')
    setTaxRate(initialValues?.taxRate != null ? String(initialValues.taxRate) : '10')
  }, [initialValues])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!name.trim() || !sku.trim()) {
      setError(t('products.form.error.required'))
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        name,
        sku,
        unitPrice: Number(unitPrice) || 0,
        taxRate: Number(taxRate) || 0,
      })
      if (resetOnSubmit) {
        setName('')
        setSku('')
        setUnitPrice('')
        setTaxRate('10')
      }
      onComplete?.()
    } catch {
      setError(t('products.form.error.save'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const form = (
    <Form onSubmit={handleSubmit}>
      <Input
        label={t('products.field.name')}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <Input
        label={t('products.field.sku')}
        value={sku}
        onChange={(event) => setSku(event.target.value)}
      />
      <Input
        label={t('products.field.unitPrice')}
        type="number"
        min={0}
        step={0.01}
        value={unitPrice}
        onChange={(event) => setUnitPrice(event.target.value)}
      />
      <Input
        label={t('products.field.taxRate')}
        type="number"
        min={0}
        value={taxRate}
        onChange={(event) => setTaxRate(event.target.value)}
      />
      {error && <FormError message={error} />}
      <Button type="submit" loading={isSubmitting} loadingText={t('products.form.saving')}>
        {submitLabel}
      </Button>
    </Form>
  )

  if (bare) return form

  return <Card title={title}>{form}</Card>
}
