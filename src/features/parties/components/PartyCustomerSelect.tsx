import type { SelectHTMLAttributes } from 'react'
import { ContentLoader } from '@/components/ui/ContentLoader'
import { Select } from '@/components/ui/Select'
import { TextLink } from '@/components/ui/TextLink'
import { useCustomers } from '@/features/parties/hooks/useCustomers'
import { t } from '@/config/terminology/default'

interface PartyCustomerSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
}

export function PartyCustomerSelect({
  label = t('sales.field.customer'),
  error,
  ...props
}: PartyCustomerSelectProps) {
  const { customers, isLoading } = useCustomers()

  if (isLoading) {
    return <ContentLoader />
  }

  if (customers.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <p className="text-sm text-muted">{t('sales.customer.empty')}</p>
        <TextLink to="/parties">{t('sales.customer.add')}</TextLink>
      </div>
    )
  }

  return (
    <Select
      label={label}
      error={error}
      options={customers.map((party) => ({
        value: party.id,
        label: party.name,
      }))}
      {...props}
    />
  )
}
