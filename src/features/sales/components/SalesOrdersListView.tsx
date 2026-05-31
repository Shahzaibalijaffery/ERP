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
import { canEditSalesOrder } from '@/features/sales/lib/canEdit'
import {
  canCreateDeliveryChallan,
  getChallanInvoice,
  getOrderChallan,
} from '@/features/sales/lib/salesFlow'
import { useFilteredList } from '@/features/sales/hooks/useFilteredList'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'
import { SALES_ORDER_STATUS } from '@/types/sales'
import type { SalesOrder } from '@/types/sales'

export function SalesOrdersListView() {
  const navigate = useNavigate()
  const salesOrders = useSalesStore((s) => s.salesOrders)
  const deliveryChallans = useSalesStore((s) => s.deliveryChallans)
  const invoices = useSalesStore((s) => s.invoices)
  const { search, setSearch, status, setStatus, filtered } = useFilteredList({
    items: salesOrders,
    searchFields: (o) => [o.number, o.partyName, o.sourceNumber ?? ''],
    statusField: (o) => o.status,
  })

  const columns = useMemo(
    () => [
      {
        key: 'number',
        header: 'Number',
        render: (o: SalesOrder) => (
          <TextLink to={`/sales/orders/${o.id}`}>{o.number}</TextLink>
        ),
      },
      {
        key: 'party',
        header: 'Customer',
        render: (o: SalesOrder) => (
          <TextLink to={`/parties/${o.partyId}`}>{o.partyName}</TextLink>
        ),
      },
      {
        key: 'source',
        header: 'Quotation',
        render: (o: SalesOrder) => o.sourceNumber ?? '—',
      },
      {
        key: 'status',
        header: 'Status',
        render: (o: SalesOrder) => (
          <StatusBadge
            label={o.status.replace('_', ' ')}
            variant={getQuotationStatusVariant(o.status)}
          />
        ),
      },
      {
        key: 'total',
        header: 'Total',
        render: (o: SalesOrder) => formatCurrency(o.total),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (o: SalesOrder) => {
          const challan = getOrderChallan(o.id, deliveryChallans)
          const invoice = challan ? getChallanInvoice(challan.id, invoices) : undefined
          const showDeliver = canCreateDeliveryChallan(o, deliveryChallans)

          return (
            <div className="flex flex-wrap items-center gap-2">
              <TableRowActions
                editTo={
                  canEditSalesOrder(o, deliveryChallans) ? `/sales/orders/${o.id}/edit` : undefined
                }
              />
              {showDeliver && (
                <Button
                  variant="ghost"
                  onClick={() => navigate(`/sales/delivery-challans/new?orderId=${o.id}`)}
                >
                  {t('sales.action.deliver')}
                </Button>
              )}
              {challan && (
                <TextLink to={`/sales/delivery-challans/${challan.id}`}>
                  {t('sales.action.viewChallan')}
                </TextLink>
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
    [deliveryChallans, invoices, navigate],
  )

  return (
    <>
      <PageHeader title="Sales Orders" description="Confirmed customer orders" />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search orders…" />
        <FilterSelect
          value={status}
          onChange={setStatus}
          options={[
            { value: 'all', label: 'All statuses' },
            ...Object.values(SALES_ORDER_STATUS).map((s) => ({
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
          emptyMessage="No sales orders found"
          getRowKey={(o) => o.id}
          pageSize={5}
        />
      </Card>
    </>
  )
}
