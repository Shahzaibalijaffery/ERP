import { useEffect, useState } from 'react'
import { getCustomers } from '@/features/parties/api'
import type { Party } from '@/types/party'

interface UseCustomersResult {
  customers: Party[]
  isLoading: boolean
}

export function useCustomers(): UseCustomersResult {
  const [customers, setCustomers] = useState<Party[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      setIsLoading(true)
      try {
        const data = getCustomers()
        if (active) setCustomers(data)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [])

  return { customers, isLoading }
}
