import { useParams } from 'react-router-dom'
import { PartyDetailView } from '@/features/parties/components/PartyDetailView'

export function PartyDetailPage() {
  const { partyId } = useParams()
  return <PartyDetailView partyId={partyId ?? ''} />
}
