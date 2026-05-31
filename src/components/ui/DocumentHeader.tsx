import { TextLink } from '@/components/ui/TextLink'
import { StatusBadge, getQuotationStatusVariant } from '@/components/ui/StatusBadge'

interface DocumentHeaderProps {
  number: string
  status: string
  statusLabel: string
  createdAt: string
  partyId: string
  partyName: string
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString()
}

export function DocumentHeader({
  number,
  status,
  statusLabel,
  createdAt,
  partyId,
  partyName,
}: DocumentHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">{number}</h1>
        <TextLink to={`/parties/${partyId}`} className="mt-1 block text-sm">
          {partyName}
        </TextLink>
        <p className="text-sm text-muted">{formatDate(createdAt)}</p>
      </div>
      <StatusBadge label={statusLabel} variant={getQuotationStatusVariant(status)} />
    </div>
  )
}
