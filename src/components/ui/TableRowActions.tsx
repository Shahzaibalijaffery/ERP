import { Button } from '@/components/ui/Button'
import { TextLink } from '@/components/ui/TextLink'
import { t } from '@/config/terminology/default'

interface TableRowActionsProps {
  editTo?: string
  onEdit?: () => void
  onDelete?: () => void
  deleteLabel?: string
}

export function TableRowActions({ editTo, onEdit, onDelete, deleteLabel }: TableRowActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {editTo && <TextLink to={editTo}>{t('common.edit')}</TextLink>}
      {onEdit && (
        <Button variant="ghost" onClick={onEdit}>
          {t('common.edit')}
        </Button>
      )}
      {onDelete && (
        <Button variant="ghost" onClick={onDelete}>
          {deleteLabel ?? t('common.delete')}
        </Button>
      )}
    </div>
  )
}
