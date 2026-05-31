import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { FilterSelect } from '@/components/ui/FilterSelect'
import { PageHeader } from '@/components/ui/PageHeader'
import { SearchInput } from '@/components/ui/SearchInput'
import { StatusBadge, getQuotationStatusVariant } from '@/components/ui/StatusBadge'
import { TableRowActions } from '@/components/ui/TableRowActions'
import { TextLink } from '@/components/ui/TextLink'
import { formatCurrency } from '@/features/sales/lib/calculateTotals'
import { canEditInvoicePayment } from '@/features/sales/lib/canEdit'
import { useFilteredList } from '@/features/sales/hooks/useFilteredList'
import { InvoicePaymentModal } from '@/features/sales/components/InvoicePaymentModal'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { INVOICE_STATUS, PAYMENT_STATUS } from '@/types/sales'
import type { Invoice, PaymentStatus } from '@/types/sales'

export function InvoiceListView() {
  const invoices = useSalesStore((s) => s.invoices)
  const updateInvoicePayment = useSalesStore((s) => s.updateInvoicePayment)
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)
  const { search, setSearch, status, setStatus, filtered: searchFiltered } = useFilteredList({
    items: invoices,
    searchFields: (i) => [i.number, i.partyName, i.deliveryChallanNumber],
    statusField: (i) => i.status,
  })

  const filtered = useMemo(() => {
    if (paymentFilter === 'all') return searchFiltered
    return searchFiltered.filter((i) => i.paymentStatus === paymentFilter)
  }, [searchFiltered, paymentFilter])

  const columns = useMemo(
    () => [
      {
        key: 'number',
        header: 'Number',
        render: (i: Invoice) => (
          <TextLink to={`/sales/invoices/${i.id}`}>{i.number}</TextLink>
        ),
      },
      {
        key: 'party',
        header: 'Customer',
        render: (i: Invoice) => (
          <TextLink to={`/parties/${i.partyId}`}>{i.partyName}</TextLink>
        ),
      },
      {
        key: 'challan',
        header: 'Challan',
        render: (i: Invoice) => (
          <TextLink to={`/sales/delivery-challans/${i.deliveryChallanId}`}>
            {i.deliveryChallanNumber}
          </TextLink>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (i: Invoice) => (
          <StatusBadge label={i.status} variant={getQuotationStatusVariant(i.status)} />
        ),
      },
      {
        key: 'payment',
        header: 'Payment',
        render: (i: Invoice) => (
          <StatusBadge
            label={i.paymentStatus}
            variant={getQuotationStatusVariant(i.paymentStatus)}
          />
        ),
      },
      {
        key: 'total',
        header: 'Total',
        render: (i: Invoice) => formatCurrency(i.total),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (i: Invoice) => (
          <TableRowActions
            onEdit={canEditInvoicePayment(i) ? () => setEditingInvoice(i) : undefined}
          />
        ),
      },
    ],
    [],
  )

  function handleSavePayment(invoiceId: string, paymentStatus: PaymentStatus) {
    updateInvoicePayment(invoiceId, paymentStatus)
  }

  return (
    <>
      <PageHeader title="Invoices" description="Customer invoices and payments" />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search invoices…" />
        <FilterSelect
          value={paymentFilter}
          onChange={setPaymentFilter}
          options={[
            { value: 'all', label: 'All payments' },
            ...Object.values(PAYMENT_STATUS).map((s) => ({ value: s, label: s })),
          ]}
        />
        <FilterSelect
          value={status}
          onChange={setStatus}
          options={[
            { value: 'all', label: 'All statuses' },
            ...Object.values(INVOICE_STATUS).map((s) => ({ value: s, label: s })),
          ]}
        />
      </div>
      <Card>
        <DataTable
          columns={columns}
          data={filtered}
          isLoading={false}
          emptyMessage="No invoices found"
          getRowKey={(i) => i.id}
          pageSize={5}
        />
      </Card>
      <InvoicePaymentModal
        invoice={editingInvoice}
        open={editingInvoice !== null}
        onClose={() => setEditingInvoice(null)}
        onSave={handleSavePayment}
      />
    </>
  )
}
