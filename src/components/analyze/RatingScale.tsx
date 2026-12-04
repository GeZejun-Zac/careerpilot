import { RATING_LABELS } from '../../lib/gapAnalyzer'

export function RatingScale({
  value,
  onChange,
}: {
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div className="grid grid-cols-5 overflow-hidden rounded-[4px] border border-line bg-white">
      {RATING_LABELS.map((label, index) => {
        const active = value === index
        return (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            title={`${index} · ${label}`}
            onClick={() => onChange(index)}
            className={`relative border-l border-line px-0.5 py-1.5 text-center transition-colors first:border-l-0 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-action/45 ${
              active
                ? 'bg-action'
                : 'text-ink-muted hover:bg-action/[0.06] hover:text-action'
            }`}
          >
            <span
              className={`block font-mono text-[10px] font-semibold leading-4 ${
                active ? 'text-white' : 'text-ink'
              }`}
            >
              {index}
            </span>
            <span
              className={`block truncate text-[9px] leading-4 ${
                active ? 'text-white/80' : 'text-steel-500'
              }`}
            >
              {label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
