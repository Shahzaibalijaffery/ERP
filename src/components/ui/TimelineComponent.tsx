import type { TimelineEvent } from '@/types/sales'

interface TimelineComponentProps {
  events: TimelineEvent[]
}

export function TimelineComponent({ events }: TimelineComponentProps) {
  return (
    <ol className="space-y-4">
      {events.map((event, index) => (
        <li key={event.id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span
              className={`size-3 rounded-full ${
                event.completed ? 'bg-primary' : 'bg-border'
              }`}
            />
            {index < events.length - 1 && (
              <span className="mt-1 w-px flex-1 bg-border" />
            )}
          </div>
          <div className="pb-4">
            <p className="text-sm font-medium text-foreground">{event.label}</p>
            <p className="text-xs text-muted">
              {new Date(event.date).toLocaleString()}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
