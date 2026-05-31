import { t } from '@/config/terminology/default'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

export function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b border-border bg-panel px-6">
      <span className="text-sm text-muted">{t('app.title')}</span>
      <ThemeToggle />
    </header>
  )
}
