import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { FormError } from '@/components/ui/Form'
import { FormModal } from '@/components/ui/FormModal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Stack } from '@/components/ui/Stack'
import { PartyForm } from '@/features/parties/components/PartyForm'
import { PartyList } from '@/features/parties/components/PartyList'
import { useParties } from '@/features/parties/hooks/useParties'
import { t } from '@/config/terminology/default'
import type { Party } from '@/types/party'

export function PartiesView() {
  const { parties, isLoading, error, addParty, editParty, removeParty } = useParties()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingParty, setEditingParty] = useState<Party | null>(null)

  function openAddModal() {
    setEditingParty(null)
    setModalOpen(true)
  }

  function openEditModal(party: Party) {
    setEditingParty(party)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditingParty(null)
  }

  const isEditing = editingParty !== null

  return (
    <>
      <PageHeader title={t('nav.parties')} description={t('parties.subtitle')} />
      {error && <FormError message={error} />}
      <Stack>
        <div>
          <Button onClick={openAddModal}>{t('parties.action.add')}</Button>
        </div>
        <PartyList
          parties={parties}
          isLoading={isLoading}
          onEdit={openEditModal}
          onDelete={removeParty}
        />
      </Stack>
      <FormModal
        open={modalOpen}
        title={isEditing ? t('parties.edit.formTitle') : t('parties.form.title')}
        onClose={closeModal}
        size="md"
      >
        <PartyForm
          key={editingParty?.id ?? 'new'}
          bare
          initialValues={editingParty ?? undefined}
          submitLabel={isEditing ? t('parties.edit.submit') : t('parties.form.submit')}
          resetOnSubmit={!isEditing}
          onComplete={closeModal}
          onSubmit={async (input) => {
            if (editingParty) {
              await editParty(editingParty.id, input)
            } else {
              await addParty(input)
            }
          }}
        />
      </FormModal>
    </>
  )
}
