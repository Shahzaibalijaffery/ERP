import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { FilterSelect } from '@/components/ui/FilterSelect'
import { PageHeader } from '@/components/ui/PageHeader'
import { SearchInput } from '@/components/ui/SearchInput'
import { StatusBadge, getQuotationStatusVariant } from '@/components/ui/StatusBadge'
import { TableRowActions } from '@/components/ui/TableRowActions'
import { TextLink } from '@/components/ui/TextLink'
import { Select } from '@/components/ui/Select'
import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import { canEditQuotation } from '@/features/sales/lib/canEdit'
import {
  EDITABLE_QUOTATION_STATUSES,
  canConvertQuotation,
} from '@/features/sales/lib/quotationStatus'
import { useFilteredList } from '@/features/sales/hooks/useFilteredList'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'
import { QUOTATION_STATUS } from '@/types/sales'
import type { Quotation } from '@/types/sales'

export function QuotationsListView() {
  const navigate = useNavigate()
  const quotations = useSalesStore((s) => s.quotations)
  const salesOrders = useSalesStore((s) => s.salesOrders)
  const convertQuotationToOrder = useSalesStore((s) => s.convertQuotationToOrder)
  const updateQuotationStatus = useSalesStore((s) => s.updateQuotationStatus)
  const { search, setSearch, status, setStatus, filtered } = useFilteredList({
    items: quotations,
    searchFields: (q) => [q.number, q.partyName],
    statusField: (q) => q.status,
  })

  function handleConvert(quotationId: string) {
    const order = convertQuotationToOrder(quotationId)
    if (order) navigate(`/sales/orders/${order.id}`)
  }

  const columns = useMemo(
    () => [
      {
        key: 'number',
        header: 'Number',
        render: (q: Quotation) =>
          canEditQuotation(q) ? (
            <TextLink to={`/sales/quotations/${q.id}/edit`}>{q.number}</TextLink>
          ) : (
            q.number
          ),
      },
      {
        key: 'party',
        header: 'Customer',
        render: (q: Quotation) => (
          <TextLink to={`/parties/${q.partyId}`}>{q.partyName}</TextLink>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (q: Quotation) =>
          canEditQuotation(q) ? (
            <Select
              label=""
              aria-label="Quotation status"
              className="min-w-[8rem] py-1"
              value={q.status}
              onChange={(event) => {
                updateQuotationStatus(q.id, event.target.value as Quotation['status'])
              }}
              options={EDITABLE_QUOTATION_STATUSES.map((status) => ({
                value: status,
                label: status,
              }))}
            />
          ) : (
            <StatusBadge label={q.status} variant={getQuotationStatusVariant(q.status)} />
          ),
      },
      {
        key: 'total',
        header: 'Total',
        render: (q: Quotation) => formatCurrency(q.total),
      },
      {
        key: 'date',
        header: 'Created',
        render: (q: Quotation) => new Date(q.createdAt).toLocaleDateString(),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (q: Quotation) => {
          const linkedOrder = salesOrders.find((o) => o.sourceId === q.id)
          const canConvert = canConvertQuotation(q.status) && !linkedOrder

          return (
            <div className="flex flex-wrap items-center gap-2">
              <TableRowActions
                editTo={canEditQuotation(q) ? `/sales/quotations/${q.id}/edit` : undefined}
              />
              {canConvert && (
                <Button variant="ghost" onClick={() => handleConvert(q.id)}>
                  {t('sales.action.convertToOrder')}
                </Button>
              )}
              {linkedOrder && (
                <TextLink to={`/sales/orders/${linkedOrder.id}`}>
                  {t('sales.action.viewOrder')}
                </TextLink>
              )}
            </div>
          )
        },
      },
    ],
    [salesOrders, updateQuotationStatus],
  )

  return (
    <>
      <PageHeader title="Quotations" description="Manage sales quotations" />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search quotations…" />
        <FilterSelect
          value={status}
          onChange={setStatus}
          options={[
            { value: 'all', label: 'All statuses' },
            ...Object.values(QUOTATION_STATUS).map((s) => ({ value: s, label: s })),
          ]}
        />
        <Button onClick={() => navigate('/sales/quotations/new')}>Create quotation</Button>
      </div>
      <Card>
        <DataTable
          columns={columns}
          data={filtered}
          isLoading={false}
          emptyMessage="No quotations found"
          getRowKey={(q) => q.id}
          pageSize={5}
        />
      </Card>
    </>
  )
}
