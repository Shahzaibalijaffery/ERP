import type { LabelKey } from '@/config/terminology/default'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { t } from '@/config/terminology/default'

interface ModulePlaceholderProps {
  titleKey: LabelKey
}

export function ModulePlaceholder({ titleKey }: ModulePlaceholderProps) {
  return (
    <>
      <PageHeader title={t(titleKey)} />
      <EmptyState message={t('common.comingSoon')} />
    </>
  )
}
