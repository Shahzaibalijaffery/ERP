import { useTheme } from '@/hooks/useTheme'
import { t } from '@/config/terminology/default'
import { Button } from '@/components/ui/Button'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      onClick={toggleTheme}
      aria-label={theme === 'light' ? t('theme.switch.dark') : t('theme.switch.light')}
    >
      {theme === 'light' ? t('theme.dark') : t('theme.light')}
    </Button>
  )
}
