import { useMemo, useState } from 'react'

interface UseFilteredListOptions<T> {
  items: T[]
  searchFields: (item: T) => string[]
  statusField?: (item: T) => string
}

export function useFilteredList<T>({
  items,
  searchFields,
  statusField,
}: UseFilteredListOptions<T>) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        search.trim() === '' ||
        searchFields(item).some((field) =>
          field.toLowerCase().includes(search.toLowerCase()),
        )
      const matchesStatus =
        !statusField || status === 'all' || statusField(item) === status
      return matchesSearch && matchesStatus
    })
  }, [items, search, status, searchFields, statusField])

  return { search, setSearch, status, setStatus, filtered }
}
