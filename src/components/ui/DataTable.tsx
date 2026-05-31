import { useEffect, useMemo, useState } from 'react'
import { Pagination, getTotalPages } from '@/components/ui/Pagination'
import { TableLoader } from '@/components/ui/TableLoader'

export interface DataTableColumn<T> {
  key: string
  header: string
  render: (row: T) => React.ReactNode
}

export interface DataTablePagination {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  emptyMessage: string
  getRowKey: (row: T) => string
  isLoading?: boolean
  loadingRows?: number
  pageSize?: number
  pagination?: DataTablePagination
}

export function DataTable<T>({
  columns,
  data,
  emptyMessage,
  getRowKey,
  isLoading = false,
  loadingRows = 5,
  pageSize: clientPageSize = 10,
  pagination,
}: DataTableProps<T>) {
  const [internalPage, setInternalPage] = useState(1)

  const isClientPagination = !pagination
  const page = pagination?.page ?? internalPage
  const pageSize = pagination?.pageSize ?? clientPageSize
  const total = pagination?.total ?? data.length

  useEffect(() => {
    if (!isClientPagination) return
    const totalPages = getTotalPages(data.length, pageSize)
    if (internalPage > totalPages) {
      setInternalPage(totalPages)
    }
  }, [data.length, internalPage, isClientPagination, pageSize])

  const visibleData = useMemo(() => {
    if (pagination) return data
    const start = (internalPage - 1) * pageSize
    return data.slice(start, start + pageSize)
  }, [data, internalPage, pageSize, pagination])

  function handlePageChange(nextPage: number) {
    if (pagination) {
      pagination.onPageChange(nextPage)
      return
    }
    setInternalPage(nextPage)
  }

  if (isLoading) {
    return <TableLoader columns={columns.length} rows={loadingRows} />
  }

  if (total === 0) {
    return <p className="py-8 text-center text-sm text-muted">{emptyMessage}</p>
  }

  const showPagination = total > pageSize

  return (
    <div className="overflow-hidden rounded-md border border-border">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-panel">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-4 py-3 font-medium text-muted"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleData.map((row) => (
              <tr key={getRowKey(row)} className="border-b border-border last:border-b-0">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3 text-foreground">
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showPagination && (
        <Pagination
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  )
}
