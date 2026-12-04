import { Check, Code2, Layers3, Sparkles, Workflow } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { EXPLORE_DIRECTIONS, type ExploreDirection } from '../../data/exploreDirections'

const ICONS: Record<ExploreDirection['icon'], LucideIcon> = {
  code: Code2,
  ai: Workflow,
  stack: Layers3,
}

export function DirectionPicker({
  activeId,
  onSelect,
  onFillSample,
}: {
  activeId: string | null
  onSelect: (direction: ExploreDirection) => void
  onFillSample: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div
        className="flex min-w-0 flex-wrap items-center gap-1.5"
        role="group"
        aria-label="探索方向"
      >
        <span className="mr-0.5 hidden font-mono text-[8.5px] uppercase tracking-[0.12em] text-steel-500 sm:block">
          方向
        </span>
        {EXPLORE_DIRECTIONS.map((direction) => {
          const Icon = ICONS[direction.icon]
          const selected = activeId === direction.id
          return (
            <button
              key={direction.id}
              type="button"
              onClick={() => onSelect(direction)}
              aria-pressed={selected}
              title={direction.tagline}
              className={`inline-flex h-8 items-center gap-1.5 rounded-[6px] border px-2.5 text-[10.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-300 ${
                selected
                  ? 'border-ice-300 bg-ice-50 font-medium text-action'
                  : 'border-line bg-white text-ink-muted hover:border-ice-300/70 hover:text-ink'
              }`}
            >
              <Icon
                className={`h-3 w-3 ${selected ? 'text-ice-600' : 'text-steel-400'}`}
                strokeWidth={1.9}
              />
              {direction.label}
              {selected && <Check className="h-2.5 w-2.5 text-ice-600" strokeWidth={2.4} />}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={onFillSample}
        className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-ice-200 bg-ice-50/60 px-2.5 text-[10px] font-medium text-action transition-colors hover:border-ice-300 hover:bg-ice-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-300"
      >
        <Sparkles className="h-3 w-3 text-ice-600" strokeWidth={1.9} />
        填入示例
      </button>
    </div>
  )
}
