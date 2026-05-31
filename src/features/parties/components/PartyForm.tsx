import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Form, FormError } from '@/components/ui/Form'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { t } from '@/config/terminology/default'
import type { CreatePartyInput, Party } from '@/types/party'
import { PARTY_KIND } from '@/types/party'

interface PartyFormProps {
  onSubmit: (input: CreatePartyInput) => Promise<void>
  initialValues?: Party
  title?: string
  submitLabel?: string
  resetOnSubmit?: boolean
  bare?: boolean
  onComplete?: () => void
}

export function PartyForm({
  onSubmit,
  initialValues,
  title = t('parties.form.title'),
  submitLabel = t('parties.form.submit'),
  resetOnSubmit = true,
  bare = false,
  onComplete,
}: PartyFormProps) {
  const [name, setName] = useState(initialValues?.name ?? '')
  const [email, setEmail] = useState(initialValues?.email ?? '')
  const [kind, setKind] = useState<string>(initialValues?.kind ?? PARTY_KIND.customer)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setName(initialValues?.name ?? '')
    setEmail(initialValues?.email ?? '')
    setKind(initialValues?.kind ?? PARTY_KIND.customer)
  }, [initialValues])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!name.trim() || !email.trim()) {
      setError(t('parties.form.error.required'))
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        name,
        email,
        kind: kind as CreatePartyInput['kind'],
      })
      if (resetOnSubmit) {
        setName('')
        setEmail('')
        setKind(PARTY_KIND.customer)
      }
      onComplete?.()
    } catch {
      setError(t('parties.form.error.save'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const form = (
    <Form onSubmit={handleSubmit}>
      <Input
        label={t('parties.field.name')}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <Input
        label={t('parties.field.email')}
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Select
        label={t('parties.field.kind')}
        value={kind}
        onChange={(event) => setKind(event.target.value)}
        options={[
          { value: PARTY_KIND.customer, label: t('parties.kind.customer') },
          { value: PARTY_KIND.supplier, label: t('parties.kind.supplier') },
        ]}
      />
      {error && <FormError message={error} />}
      <Button type="submit" loading={isSubmitting} loadingText={t('parties.form.saving')}>
        {submitLabel}
      </Button>
    </Form>
  )

  if (bare) return form

  return <Card title={title}>{form}</Card>
}
