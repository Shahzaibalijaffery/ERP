import type { CreatePartyInput, Paginated, Party, UpdatePartyInput } from '@/types/party'
import { PARTY_KIND } from '@/types/party'

const STORAGE_KEY = 'erp-parties'

const seedParties: Party[] = [
  {
    id: 'party-1',
    name: 'Acme Corp',
    email: 'contact@acme.com',
    kind: PARTY_KIND.customer,
    createdAt: '2026-05-01T10:00:00.000Z',
  },
  {
    id: 'party-2',
    name: 'Northwind Supplies',
    email: 'orders@northwind.com',
    kind: PARTY_KIND.supplier,
    createdAt: '2026-05-10T14:30:00.000Z',
  },
  {
    id: 'party-3',
    name: 'Globex Industries',
    email: 'sales@globex.com',
    kind: PARTY_KIND.customer,
    createdAt: '2026-05-12T09:00:00.000Z',
  },
  {
    id: 'party-4',
    name: 'Wayne Enterprises',
    email: 'procurement@wayne.com',
    kind: PARTY_KIND.customer,
    createdAt: '2026-05-18T11:00:00.000Z',
  },
  {
    id: 'party-5',
    name: 'Stark Industries',
    email: 'orders@stark.com',
    kind: PARTY_KIND.customer,
    createdAt: '2026-05-20T09:30:00.000Z',
  },
]

function readParties(): Party[] {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedParties))
    return seedParties
  }

  return JSON.parse(stored) as Party[]
}

export function getCustomers(): Party[] {
  return readParties().filter((party) => party.kind === PARTY_KIND.customer)
}

function writeParties(parties: Party[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(parties))
}

function delay<T>(value: T, ms = 200): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms)
  })
}

export async function getParties(): Promise<Paginated<Party>> {
  const data = readParties().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
  return delay({ data, total: data.length })
}

export async function getParty(id: string): Promise<Party | null> {
  const party = readParties().find((item) => item.id === id) ?? null
  return delay(party)
}

export async function createParty(input: CreatePartyInput): Promise<Party> {
  const party: Party = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email: input.email.trim(),
    kind: input.kind,
    createdAt: new Date().toISOString(),
  }

  const parties = readParties()
  writeParties([party, ...parties])
  return delay(party)
}

export async function updateParty(id: string, input: UpdatePartyInput): Promise<Party | null> {
  const parties = readParties()
  const index = parties.findIndex((item) => item.id === id)
  if (index === -1) return delay(null)

  const updated: Party = {
    ...parties[index],
    name: input.name.trim(),
    email: input.email.trim(),
    kind: input.kind,
  }

  parties[index] = updated
  writeParties(parties)
  return delay(updated)
}

export async function deleteParty(id: string): Promise<void> {
  const parties = readParties().filter((item) => item.id !== id)
  writeParties(parties)
  return delay(undefined)
}
