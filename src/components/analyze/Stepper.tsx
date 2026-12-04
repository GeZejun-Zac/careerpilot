import { Check } from 'lucide-react'

export interface StepMeta {
  title: string
  desc: string
}

export function Stepper({
  steps,
  current,
  onSelect,
}: {
  steps: StepMeta[]
  current: number
  onSelect: (index: number) => void
}) {
  const progress = steps.length > 1 ? current / (steps.length - 1) : 0

  return (
    <nav
      aria-label="分析步骤"
      className="overflow-hidden rounded-control border border-line bg-white/85"
    >
      <ol className="flex">
        {steps.map((step, index) => {
          const isDone = index < current
          const isActive = index === current
          return (
            <li
              key={step.title}
              className={`relative flex-1 border-r border-line last:border-r-0 ${
                isActive ? 'bg-ice-50/70' : ''
              }`}
            >
              <button
                type="button"
                disabled={index > current}
                onClick={() => onSelect(index)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`第 ${index + 1} 步：${step.title}`}
                title={step.desc}
                className={`flex h-10 w-full items-center justify-center gap-1.5 px-1.5 text-left transition-colors sm:px-3 ${
                  index > current
                    ? 'cursor-default text-steel-400'
                    : 'cursor-pointer hover:bg-canvas/60'
                }`}
              >
                <span
                  className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border font-mono text-[8.5px] ${
                    isActive
                      ? 'border-ice-400 bg-ice-500 text-white'
                      : isDone
                        ? 'border-action/20 bg-action/[0.06] text-action'
                        : 'border-line bg-white text-steel-400'
                  }`}
                >
                  {isDone ? (
                    <Check className="h-2.5 w-2.5" strokeWidth={2.6} />
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={`truncate text-[9.5px] leading-none sm:text-[10.5px] ${
                    isActive
                      ? 'font-semibold text-ink'
                      : isDone
                        ? 'font-medium text-ink-soft'
                        : 'text-steel-400'
                  }`}
                >
                  {step.title}
                </span>
                {isActive && (
                  <span
                    className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-ice-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          )
        })}
      </ol>
      <div className="h-[3px] bg-canvas-deep/70" aria-hidden="true">
        <div
          className="h-full rounded-r-full bg-ice-400/80 transition-[width] duration-500"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </nav>
  )
}
