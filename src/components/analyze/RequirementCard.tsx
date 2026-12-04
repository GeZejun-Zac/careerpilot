import { ChevronDown, Quote } from 'lucide-react'
import type { JDSkillRequirement } from '../../types'
import { CATEGORY_STYLES } from '../../data/skills'
import { LevelBadge } from '../ui/Badges'
import { ProgressBar } from '../ui/ProgressBar'

export function RequirementCard({ requirement }: { requirement: JDSkillRequirement }) {
  const style = CATEGORY_STYLES[requirement.category]

  return (
    <details className="group border-t border-line first:border-t-0">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 transition-colors hover:bg-canvas/45 [&::-webkit-details-marker]:hidden">
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-ink">
          {requirement.name}
        </span>
        <LevelBadge level={requirement.level} />
        <span className="hidden font-mono text-[9px] tabular-nums text-steel-500 sm:inline">
          W {requirement.weight.toFixed(2)}
        </span>
        <ChevronDown
          className="h-3 w-3 shrink-0 text-steel-400 transition-transform group-open:rotate-180"
          strokeWidth={1.8}
        />
      </summary>

      <div className="px-3 pb-3">
        <div className="rounded-[5px] border border-line/80 bg-canvas/45 px-2.5 py-2">
          <p className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.08em] text-steel-400">
            <Quote className="h-2.5 w-2.5" strokeWidth={2} />
            原文依据 · {requirement.mentions} 次提及
          </p>
          <div className="mt-1.5 space-y-1.5">
            {requirement.evidence.slice(0, 2).map((line) => (
              <p key={line} className="text-[10px] leading-5 text-ink-muted">
                「{line}」
              </p>
            ))}
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <ProgressBar
            value={Math.min(100, (requirement.weight / 1.3) * 100)}
            height={2}
            className="flex-1"
            trackClassName="rounded-[1px] bg-canvas-deep"
            fillClassName="bg-action/70"
          />
          <span className="font-mono text-[8.5px] text-steel-500">
            JD 权重 {requirement.weight.toFixed(2)}
          </span>
        </div>
      </div>
    </details>
  )
}
