import { useCallback, useEffect, useState } from 'react'
import { createParty, deleteParty, getParties, updateParty } from '@/features/parties/api'
import type { CreatePartyInput, Party, UpdatePartyInput } from '@/types/party'

interface UsePartiesResult {
  parties: Party[]
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
  addParty: (input: CreatePartyInput) => Promise<void>
  editParty: (id: string, input: UpdatePartyInput) => Promise<void>
  removeParty: (id: string) => Promise<void>
}

export function useParties(): UsePartiesResult {
  const [parties, setParties] = useState<Party[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await getParties()
      setParties(result.data)
    } catch {
      setError('Could not load parties. Try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refetch()
  }, [refetch])

  const addParty = useCallback(async (input: CreatePartyInput) => {
    setError(null)
    try {
      await createParty(input)
      await refetch()
    } catch {
      setError('Could not save party. Try again.')
      throw new Error('create failed')
    }
  }, [refetch])

  const editParty = useCallback(async (id: string, input: UpdatePartyInput) => {
    setError(null)
    try {
      await updateParty(id, input)
      await refetch()
    } catch {
      setError('Could not save party. Try again.')
      throw new Error('update failed')
    }
  }, [refetch])

  const removeParty = useCallback(async (id: string) => {
    setError(null)
    try {
      await deleteParty(id)
      await refetch()
    } catch {
      setError('Could not delete party. Try again.')
    }
  }, [refetch])

  return { parties, isLoading, error, refetch, addParty, editParty, removeParty }
}
