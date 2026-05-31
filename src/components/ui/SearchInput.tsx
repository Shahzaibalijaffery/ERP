import { cn } from '@/lib/utils'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  className?: string
}

export function SearchInput({ value, onChange, placeholder, className }: SearchInputProps) {
  return (
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className={cn(
        'w-full max-w-xs rounded-md border border-border bg-panel px-3 py-2 text-sm text-foreground outline-none focus:border-primary',
        className,
      )}
    />
  )
}
