import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/app/layouts/AppLayout'
import { SalesLayout } from '@/app/layouts/SalesLayout'
import { DashboardPage } from '@/app/pages/DashboardPage'
import { PartiesPage } from '@/app/pages/PartiesPage'
import { PartyDetailPage } from '@/app/pages/PartyDetailPage'
import { InventoryPage } from '@/app/pages/InventoryPage'
import { ProductDetailPage } from '@/app/pages/ProductDetailPage'
import { SettingsPage } from '@/app/pages/SettingsPage'
import { SalesDashboardPage } from '@/app/pages/sales/SalesDashboardPage'
import { QuotationsListPage } from '@/app/pages/sales/QuotationsListPage'
import { QuotationCreatePage } from '@/app/pages/sales/QuotationCreatePage'
import { QuotationEditPage } from '@/app/pages/sales/QuotationEditPage'
import { SalesOrdersListPage } from '@/app/pages/sales/SalesOrdersListPage'
import { SalesOrderDetailPage } from '@/app/pages/sales/SalesOrderDetailPage'
import { SalesOrderEditPage } from '@/app/pages/sales/SalesOrderEditPage'
import { DeliveryChallanListPage } from '@/app/pages/sales/DeliveryChallanListPage'
import { DeliveryChallanCreatePage } from '@/app/pages/sales/DeliveryChallanCreatePage'
import { DeliveryChallanDetailPage } from '@/app/pages/sales/DeliveryChallanDetailPage'
import { DeliveryChallanEditPage } from '@/app/pages/sales/DeliveryChallanEditPage'
import { InvoiceListPage } from '@/app/pages/sales/InvoiceListPage'
import { InvoiceDetailPage } from '@/app/pages/sales/InvoiceDetailPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'parties', element: <PartiesPage /> },
      { path: 'parties/:partyId', element: <PartyDetailPage /> },
      { path: 'inventory', element: <InventoryPage /> },
      { path: 'inventory/:productId', element: <ProductDetailPage /> },
      {
        path: 'sales',
        element: <SalesLayout />,
        children: [
          { index: true, element: <SalesDashboardPage /> },
          { path: 'quotations', element: <QuotationsListPage /> },
          { path: 'quotations/new', element: <QuotationCreatePage /> },
          { path: 'quotations/:quotationId/edit', element: <QuotationEditPage /> },
          { path: 'orders', element: <SalesOrdersListPage /> },
          { path: 'orders/:orderId/edit', element: <SalesOrderEditPage /> },
          { path: 'orders/:orderId', element: <SalesOrderDetailPage /> },
          { path: 'delivery-challans', element: <DeliveryChallanListPage /> },
          { path: 'delivery-challans/new', element: <DeliveryChallanCreatePage /> },
          { path: 'delivery-challans/:challanId/edit', element: <DeliveryChallanEditPage /> },
          { path: 'delivery-challans/:challanId', element: <DeliveryChallanDetailPage /> },
          { path: 'invoices', element: <InvoiceListPage /> },
          { path: 'invoices/:invoiceId', element: <InvoiceDetailPage /> },
        ],
      },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])
