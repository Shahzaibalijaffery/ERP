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
import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import { canEditDeliveryChallan } from '@/features/sales/lib/canEdit'
import { canGenerateInvoice, getChallanInvoice } from '@/features/sales/lib/salesFlow'
import { useFilteredList } from '@/features/sales/hooks/useFilteredList'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'
import { DELIVERY_CHALLAN_STATUS } from '@/types/sales'
import type { DeliveryChallan } from '@/types/sales'

export function DeliveryChallanListView() {
  const navigate = useNavigate()
  const deliveryChallans = useSalesStore((s) => s.deliveryChallans)
  const invoices = useSalesStore((s) => s.invoices)
  const createInvoiceFromChallan = useSalesStore((s) => s.createInvoiceFromChallan)
  const { search, setSearch, status, setStatus, filtered } = useFilteredList({
    items: deliveryChallans,
    searchFields: (c) => [c.number, c.partyName, c.salesOrderNumber],
    statusField: (c) => c.status,
  })

  function handleGenerateInvoice(challanId: string) {
    const invoice = createInvoiceFromChallan(challanId)
    if (invoice) navigate(`/sales/invoices/${invoice.id}`)
  }

  const columns = useMemo(
    () => [
      {
        key: 'number',
        header: 'Number',
        render: (c: DeliveryChallan) => (
          <TextLink to={`/sales/delivery-challans/${c.id}`}>{c.number}</TextLink>
        ),
      },
      {
        key: 'party',
        header: 'Customer',
        render: (c: DeliveryChallan) => (
          <TextLink to={`/parties/${c.partyId}`}>{c.partyName}</TextLink>
        ),
      },
      {
        key: 'order',
        header: 'Sales Order',
        render: (c: DeliveryChallan) => (
          <TextLink to={`/sales/orders/${c.salesOrderId}`}>{c.salesOrderNumber}</TextLink>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (c: DeliveryChallan) => (
          <StatusBadge
            label={c.status.replace('_', ' ')}
            variant={getQuotationStatusVariant(c.status)}
          />
        ),
      },
      {
        key: 'total',
        header: 'Total',
        render: (c: DeliveryChallan) => formatCurrency(c.total),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (c: DeliveryChallan) => {
          const invoice = getChallanInvoice(c.id, invoices)
          const showGenerate = canGenerateInvoice(c, invoices)

          return (
            <div className="flex flex-wrap items-center gap-2">
              <TableRowActions
                editTo={
                  canEditDeliveryChallan(c, invoices)
                    ? `/sales/delivery-challans/${c.id}/edit`
                    : undefined
                }
              />
              {showGenerate && (
                <Button variant="ghost" onClick={() => handleGenerateInvoice(c.id)}>
                  {t('sales.action.generateInvoice')}
                </Button>
              )}
              {invoice && (
                <TextLink to={`/sales/invoices/${invoice.id}`}>
                  {t('sales.action.viewInvoice')}
                </TextLink>
              )}
            </div>
          )
        },
      },
    ],
    [invoices, createInvoiceFromChallan, navigate],
  )

  return (
    <>
      <PageHeader title="Delivery Challans" description="Track product deliveries" />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search challans…" />
        <FilterSelect
          value={status}
          onChange={setStatus}
          options={[
            { value: 'all', label: 'All statuses' },
            ...Object.values(DELIVERY_CHALLAN_STATUS).map((s) => ({
              value: s,
              label: s.replace('_', ' '),
            })),
          ]}
        />
      </div>
      <Card>
        <DataTable
          columns={columns}
          data={filtered}
          isLoading={false}
          emptyMessage="No delivery challans found"
          getRowKey={(c) => c.id}
          pageSize={5}
        />
      </Card>
    </>
  )
}
