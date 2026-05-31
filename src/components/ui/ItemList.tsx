import { TextLink } from '@/components/ui/TextLink'

export interface ItemListEntry {
  id: string
  href: string
  title: string
  meta: string
}

interface ItemListProps {
  items: ItemListEntry[]
}

export function ItemList({ items }: ItemListProps) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between gap-4">
          <TextLink to={item.href}>{item.title}</TextLink>
          <span className="text-sm text-muted">{item.meta}</span>
        </li>
      ))}
    </ul>
  )
}
