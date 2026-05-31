import { useEffect, useMemo } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { ContentLoader } from '@/components/ui/ContentLoader'
import { Input } from '@/components/ui/Input'
import { PriceSummaryCard } from '@/components/ui/PriceSummaryCard'
import { Select } from '@/components/ui/Select'
import { PartyCustomerSelect } from '@/features/parties/components/PartyCustomerSelect'
import { useCustomers } from '@/features/parties/hooks/useCustomers'
import { useProducts } from '@/features/products/hooks/useProducts'
import { EDITABLE_QUOTATION_STATUSES } from '@/features/sales/lib/quotationStatus'
import { calculateTotals } from '@/features/sales/lib/calculateTotals'
import { t } from '@/config/terminology/default'
import type { CreateQuotationInput, LineItem, QuotationStatus, UpdateSalesOrderInput } from '@/types/sales'
import { QUOTATION_STATUS } from '@/types/sales'
import type { Product } from '@/types/product'

interface QuotationFormValues {
  partyId: string
  notes: string
  status: QuotationStatus
  documentDiscount: number
  lineItems: Omit<LineItem, 'id'>[]
}

type ProductLineItemsFormProps =
  | {
      mode: 'quotation'
      onSubmit: (input: CreateQuotationInput) => void
      initialValues?: Partial<QuotationFormValues>
      submitLabel?: string
    }
  | {
      mode: 'salesOrder'
      partyName: string
      onSubmit: (input: UpdateSalesOrderInput) => void
      initialValues?: Pick<QuotationFormValues, 'documentDiscount' | 'lineItems'>
      submitLabel?: string
    }

function emptyLineItem(product?: Product): Omit<LineItem, 'id'> {
  return {
    productId: product?.id ?? '',
    productName: product?.name ?? '',
    quantity: 1,
    unitPrice: product?.unitPrice ?? 0,
    discount: 0,
    taxRate: product?.taxRate ?? 0,
  }
}

export function ProductLineItemsForm(props: ProductLineItemsFormProps) {
  const { customers, isLoading: customersLoading } = useCustomers()
  const { products, isLoading: productsLoading } = useProducts()
  const isQuotation = props.mode === 'quotation'

  const { register, control, handleSubmit, setValue, reset } = useForm<QuotationFormValues>({
    defaultValues: {
      partyId: isQuotation ? (props.initialValues?.partyId ?? '') : '',
      notes: isQuotation ? (props.initialValues?.notes ?? '') : '',
      status:
        isQuotation && props.initialValues && 'status' in props.initialValues
          ? (props.initialValues.status ?? QUOTATION_STATUS.draft)
          : QUOTATION_STATUS.draft,
      documentDiscount: props.initialValues?.documentDiscount ?? 0,
      lineItems: props.initialValues?.lineItems ?? [emptyLineItem()],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'lineItems' })
  const watchedItems = useWatch({ control, name: 'lineItems' })
  const documentDiscount = useWatch({ control, name: 'documentDiscount' }) ?? 0

  useEffect(() => {
    if (props.initialValues) {
      reset({
        partyId:
          isQuotation && 'partyId' in props.initialValues
            ? (props.initialValues.partyId ?? '')
            : '',
        notes:
          isQuotation && 'notes' in props.initialValues
            ? (props.initialValues.notes ?? '')
            : '',
        status:
          isQuotation && 'status' in props.initialValues
            ? (props.initialValues.status ?? QUOTATION_STATUS.draft)
            : QUOTATION_STATUS.draft,
        documentDiscount: props.initialValues.documentDiscount ?? 0,
        lineItems: props.initialValues.lineItems ?? [emptyLineItem(products[0])],
      })
    }
  }, [props.initialValues, reset, isQuotation, products])

  useEffect(() => {
    if (isQuotation && !props.initialValues && customers[0]?.id) {
      setValue('partyId', customers[0].id)
    }
  }, [customers, setValue, isQuotation, props.initialValues])

  useEffect(() => {
    if (!props.initialValues && products[0]) {
      setValue('lineItems.0', emptyLineItem(products[0]))
    }
  }, [products, setValue, props.initialValues])

  const totals = useMemo(() => {
    const items = (watchedItems ?? []).map((item, index) => ({
      ...item,
      id: fields[index]?.id ?? String(index),
    }))
    return calculateTotals(items, Number(documentDiscount))
  }, [watchedItems, documentDiscount, fields])

  function handleProductChange(index: number, productId: string) {
    const product = products.find((p) => p.id === productId)
    if (!product) return
    setValue(`lineItems.${index}.productId`, product.id)
    setValue(`lineItems.${index}.productName`, product.name)
    setValue(`lineItems.${index}.unitPrice`, product.unitPrice)
    setValue(`lineItems.${index}.taxRate`, product.taxRate)
  }

  function submit(values: QuotationFormValues) {
    if (props.mode === 'salesOrder') {
      props.onSubmit({
        lineItems: values.lineItems,
        discountTotal: Number(values.documentDiscount),
      })
      return
    }

    const party = customers.find((p) => p.id === values.partyId)
    if (!party) return
    props.onSubmit({
      partyId: party.id,
      partyName: party.name,
      lineItems: values.lineItems,
      notes: values.notes,
      discountTotal: Number(values.documentDiscount),
      status: values.status,
    })
  }

  if (customersLoading || productsLoading) {
    return <ContentLoader />
  }

  const submitLabel =
    props.submitLabel ?? (isQuotation ? 'Save quotation' : t('sales.edit.order.submit'))

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      {isQuotation ? (
        <PartyCustomerSelect {...register('partyId', { required: true })} />
      ) : (
        <div>
          <p className="mb-1 text-sm font-medium text-muted">{t('sales.field.customer')}</p>
          <p className="text-sm text-foreground">{props.partyName}</p>
        </div>
      )}
      {isQuotation && <Input label="Notes" {...register('notes')} />}
      {isQuotation && (
        <Select
          label={t('sales.quotation.field.status')}
          {...register('status')}
          options={EDITABLE_QUOTATION_STATUSES.map((status) => ({
            value: status,
            label: status,
          }))}
        />
      )}

      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-panel">
              <th className="px-3 py-2 font-medium text-muted">{t('products.field.name')}</th>
              <th className="px-3 py-2 font-medium text-muted">Qty</th>
              <th className="px-3 py-2 font-medium text-muted">{t('products.field.unitPrice')}</th>
              <th className="px-3 py-2 font-medium text-muted">Discount</th>
              <th className="px-3 py-2 font-medium text-muted">{t('products.field.taxRate')}</th>
              <th className="px-3 py-2 font-medium text-muted" />
            </tr>
          </thead>
          <tbody>
            {fields.map((field, index) => (
              <tr key={field.id} className="border-b border-border">
                <td className="px-3 py-2">
                  <select
                    className="w-full rounded-md border border-border bg-panel px-2 py-1.5 text-sm"
                    {...register(`lineItems.${index}.productId`)}
                    onChange={(e) => handleProductChange(index, e.target.value)}
                  >
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} ({product.sku})
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={1}
                    className="w-20 rounded-md border border-border bg-panel px-2 py-1.5 text-sm"
                    {...register(`lineItems.${index}.quantity`, { valueAsNumber: true })}
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    className="w-24 rounded-md border border-border bg-panel px-2 py-1.5 text-sm"
                    {...register(`lineItems.${index}.unitPrice`, { valueAsNumber: true })}
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    className="w-24 rounded-md border border-border bg-panel px-2 py-1.5 text-sm"
                    {...register(`lineItems.${index}.discount`, { valueAsNumber: true })}
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={0}
                    className="w-16 rounded-md border border-border bg-panel px-2 py-1.5 text-sm"
                    {...register(`lineItems.${index}.taxRate`, { valueAsNumber: true })}
                  />
                </td>
                <td className="px-3 py-2">
                  <Button type="button" variant="ghost" onClick={() => remove(index)}>
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button
        type="button"
        variant="ghost"
        onClick={() => append(emptyLineItem(products[0]))}
        disabled={products.length === 0}
      >
        Add product
      </Button>

      <Input
        label="Document discount"
        type="number"
        min={0}
        step={0.01}
        {...register('documentDiscount', { valueAsNumber: true })}
      />

      <PriceSummaryCard totals={totals} title="Summary" />

      <Button type="submit" disabled={isQuotation && (customers.length === 0 || products.length === 0)}>
        {submitLabel}
      </Button>
    </form>
  )
}
