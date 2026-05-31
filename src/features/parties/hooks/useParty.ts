import { useCallback, useEffect, useState } from 'react'
import { getParty } from '@/features/parties/api'
import type { Party } from '@/types/party'

interface UsePartyResult {
  party: Party | null
  isLoading: boolean
  error: string | null
}

export function useParty(id: string | undefined): UsePartyResult {
  const [party, setParty] = useState<Party | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!id) {
      setParty(null)
      setError('Party not found.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const result = await getParty(id)
      if (!result) {
        setParty(null)
        setError('Party not found.')
        return
      }
      setParty(result)
    } catch {
      setError('Could not load party. Try again.')
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    void load()
  }, [load])

  return { party, isLoading, error }
}
