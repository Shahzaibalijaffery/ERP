import { TextLink } from '@/components/ui/TextLink'

export interface TraceLink {
  label: string
  href?: string
}

interface DocumentTraceProps {
  links: TraceLink[]
}

export function DocumentTrace({ links }: DocumentTraceProps) {
  return (
    <nav className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-panel px-4 py-3 text-sm">
      {links.map((link, index) => (
        <span key={link.label} className="flex items-center gap-2">
          {index > 0 && <span className="text-muted">→</span>}
          {link.href ? (
            <TextLink to={link.href}>{link.label}</TextLink>
          ) : (
            <span className="font-medium text-foreground">{link.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
