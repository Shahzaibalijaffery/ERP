import { useMemo } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { TableRowActions } from '@/components/ui/TableRowActions'
import { TextLink } from '@/components/ui/TextLink'
import { t } from '@/config/terminology/default'
import type { Party } from '@/types/party'
import { PARTY_KIND } from '@/types/party'

interface PartyListProps {
  parties: Party[]
  isLoading: boolean
  onEdit: (party: Party) => void
  onDelete: (id: string) => Promise<void>
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString()
}

export function PartyList({ parties, isLoading, onEdit, onDelete }: PartyListProps) {
  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: t('parties.field.name'),
        render: (party: Party) => (
          <TextLink to={`/parties/${party.id}`}>{party.name}</TextLink>
        ),
      },
      {
        key: 'email',
        header: t('parties.field.email'),
        render: (party: Party) => party.email,
      },
      {
        key: 'kind',
        header: t('parties.field.kind'),
        render: (party: Party) => (
          <Badge variant={party.kind === PARTY_KIND.customer ? 'customer' : 'supplier'}>
            {party.kind === PARTY_KIND.customer
              ? t('parties.kind.customer')
              : t('parties.kind.supplier')}
          </Badge>
        ),
      },
      {
        key: 'createdAt',
        header: t('parties.field.created'),
        render: (party: Party) => formatDate(party.createdAt),
      },
      {
        key: 'actions',
        header: t('parties.field.actions'),
        render: (party: Party) => (
          <TableRowActions
            onEdit={() => onEdit(party)}
            onDelete={() => void onDelete(party.id)}
            deleteLabel={t('parties.action.delete')}
          />
        ),
      },
    ],
    [onEdit, onDelete],
  )

  return (
    <Card title={t('parties.list.title')}>
      <DataTable
        columns={columns}
        data={parties}
        isLoading={isLoading}
        emptyMessage={t('parties.list.empty')}
        getRowKey={(party) => party.id}
      />
    </Card>
  )
}
