import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageLoader } from '@/components/ui/PageLoader'
import { PriceSummaryCard } from '@/components/ui/PriceSummaryCard'
import { Stack } from '@/components/ui/Stack'
import { TextLink } from '@/components/ui/TextLink'
import { calculateTotals } from '@/features/sales/lib/calculateTotals'
import { canCreateDeliveryChallan, getOrderChallan } from '@/features/sales/lib/salesFlow'
import { useSalesStore } from '@/features/sales/store/salesStore'
import { t } from '@/config/terminology/default'
import type { DeliveryLineItem } from '@/types/sales'

export function DeliveryChallanCreateView() {
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('orderId') ?? ''
  const navigate = useNavigate()
  const order = useSalesStore((s) => s.getSalesOrder(orderId))
  const deliveryChallans = useSalesStore((s) => s.deliveryChallans)
  const createDeliveryChallan = useSalesStore((s) => s.createDeliveryChallan)

  const existingChallan = order ? getOrderChallan(order.id, deliveryChallans) : undefined

  const [items, setItems] = useState<DeliveryLineItem[]>(() =>
    order
      ? order.lineItems.map((item) => ({
          ...item,
          orderedQuantity: item.quantity,
          deliveredQuantity: item.quantity,
        }))
      : [],
  )

  const totals = useMemo(() => calculateTotals(items), [items])
  const hasDeliveredQty = items.some((item) => item.deliveredQuantity > 0)

  if (!orderId) {
    return (
      <Stack>
        <PageHeader title="Create Delivery Challan" description="Record a product delivery" />
        <Card>
          <EmptyState message={t('sales.challan.create.noOrder')} />
          <div className="pb-6 text-center">
            <TextLink to="/sales/orders">{t('sales.action.viewOrder')}</TextLink>
          </div>
        </Card>
      </Stack>
    )
  }

  if (!order) return <PageLoader />

  if (existingChallan || !canCreateDeliveryChallan(order, deliveryChallans)) {
    return (
      <Stack>
        <PageHeader
          title="Create Delivery Challan"
          description={`From ${order.number} — ${order.partyName}`}
        />
        <Card>
          <EmptyState message={t('sales.challan.create.alreadyExists')} />
          <div className="flex justify-center gap-4 pb-6">
            {existingChallan && (
              <TextLink to={`/sales/delivery-challans/${existingChallan.id}`}>
                {t('sales.action.viewChallan')}
              </TextLink>
            )}
            <TextLink to={`/sales/orders/${order.id}`}>{t('sales.action.viewOrder')}</TextLink>
          </div>
        </Card>
      </Stack>
    )
  }

  function updateDeliveredQty(index: number, qty: number) {
    setItems((current) =>
      current.map((item, i) =>
        i === index
          ? { ...item, deliveredQuantity: Math.min(Math.max(0, qty), item.orderedQuantity) }
          : item,
      ),
    )
  }

  function handleSubmit() {
    if (!order || !hasDeliveredQty) return
    const challan = createDeliveryChallan(order.id, items)
    if (challan) navigate(`/sales/delivery-challans/${challan.id}`)
  }

  return (
    <Stack>
      <TextLink to={`/sales/orders/${order.id}`}>{t('sales.edit.back')}</TextLink>
      <PageHeader
        title="Create Delivery Challan"
        description={`From ${order.number} — ${order.partyName}`}
      />
      <Card title="Select delivery quantities">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-3 py-2 font-medium text-muted">Product</th>
                <th className="px-3 py-2 font-medium text-muted">Ordered</th>
                <th className="px-3 py-2 font-medium text-muted">Deliver now</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id} className="border-b border-border">
                  <td className="px-3 py-2 text-foreground">{item.productName}</td>
                  <td className="px-3 py-2 text-foreground">{item.orderedQuantity}</td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      max={item.orderedQuantity}
                      value={item.deliveredQuantity}
                      onChange={(e) => updateDeliveredQty(index, Number(e.target.value))}
                      className="w-24 rounded-md border border-border bg-panel px-2 py-1.5 text-sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <PriceSummaryCard totals={totals} />
      {!hasDeliveredQty && (
        <p className="text-sm text-muted">{t('sales.challan.create.noQuantity')}</p>
      )}
      <Button onClick={handleSubmit} disabled={!hasDeliveredQty}>
        Create challan
      </Button>
    </Stack>
  )
}
