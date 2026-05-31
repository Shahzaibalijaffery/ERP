import type { ChartDataPoint } from '@/types/sales'

interface SimpleBarChartProps {
  title: string
  data: ChartDataPoint[]
}

export function SimpleBarChart({ title, data }: SimpleBarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1)

  return (
    <div className="rounded-lg border border-border bg-panel p-4">
      <h3 className="mb-4 text-sm font-semibold text-foreground">{title}</h3>
      <div className="flex h-40 items-end gap-2">
        {data.map((point) => (
          <div key={point.label} className="flex flex-1 flex-col items-center gap-1">
            <div
              className="w-full rounded-t bg-primary/80 transition-all"
              style={{ height: `${(point.value / max) * 100}%`, minHeight: '4px' }}
            />
            <span className="text-xs text-muted">{point.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
