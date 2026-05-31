import { Card } from '@/components/ui/Card'
import { DetailField, DetailGrid } from '@/components/ui/DetailGrid'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageLoader } from '@/components/ui/PageLoader'
import { Stack } from '@/components/ui/Stack'
import { TextLink } from '@/components/ui/TextLink'
import { Badge } from '@/components/ui/Badge'
import { PartySalesDocuments } from '@/features/parties/components/PartySalesDocuments'
import { useParty } from '@/features/parties/hooks/useParty'
import { t } from '@/config/terminology/default'
import { PARTY_KIND } from '@/types/party'

interface PartyDetailViewProps {
  partyId: string
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString()
}

export function PartyDetailView({ partyId }: PartyDetailViewProps) {
  const { party, isLoading, error } = useParty(partyId)

  if (isLoading) {
    return <PageLoader />
  }

  if (error || !party) {
    return (
      <Stack>
        <PageHeader title={t('parties.detail.notFound')} />
        <TextLink to="/parties">{t('parties.back.list')}</TextLink>
      </Stack>
    )
  }

  return (
    <Stack>
      <PageHeader title={party.name} description={t('parties.detail.subtitle')} />
      <TextLink to="/parties">{t('parties.back.list')}</TextLink>
      <Card title={t('parties.detail.title')}>
        <DetailGrid>
          <DetailField label={t('parties.field.email')}>{party.email}</DetailField>
          <DetailField label={t('parties.field.kind')}>
            <Badge variant={party.kind === PARTY_KIND.customer ? 'customer' : 'supplier'}>
              {party.kind === PARTY_KIND.customer
                ? t('parties.kind.customer')
                : t('parties.kind.supplier')}
            </Badge>
          </DetailField>
          <DetailField label={t('parties.field.created')}>
            {formatDate(party.createdAt)}
          </DetailField>
        </DetailGrid>
      </Card>
      {party.kind === PARTY_KIND.customer && (
        <PartySalesDocuments partyId={party.id} />
      )}
    </Stack>
  )
}
