import { ArrowRight } from 'lucide-react'
import type { SkillGap } from '../../types'
import { RATING_LABELS } from '../../lib/gapAnalyzer'
import { CategoryChip, LevelBadge, StatusBadge } from '../ui/Badges'
import { ProgressBar } from '../ui/ProgressBar'
import { RatingScale } from './RatingScale'

export function AssessmentItem({
  gap,
  evidence,
  onChange,
}: {
  gap: SkillGap
  evidence?: string
  onChange: (value: number) => void
}) {
  return (
    <article className="flex flex-wrap items-center gap-x-8 gap-y-3.5 px-4 py-3.5 sm:px-5">
      <div className="min-w-[240px] flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h4 className="mr-1 text-[13px] font-semibold text-ink">{gap.name}</h4>
          <CategoryChip category={gap.category} />
          <LevelBadge level={gap.level} />
          <StatusBadge status={gap.status} />
          <span className="ml-auto hidden font-mono text-[10px] text-steel-500 sm:block">
            W {gap.weight.toFixed(2)}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-muted">
          <span>
            当前 <span className="text-ink-soft">{RATING_LABELS[gap.current]}</span>
          </span>
          <ArrowRight className="h-2.5 w-2.5 text-steel-300" />
          <span>
            目标 <span className="text-ink-soft">{RATING_LABELS[gap.target]}</span>
          </span>
          <span className="text-line-strong">/</span>
          <span>{gap.gap === 0 ? '已达标，保持练习' : `还需提升 ${gap.gap} 级`}</span>
        </div>

        <ProgressBar
          value={(gap.current / 4) * 100}
          marker={(gap.target / 4) * 100}
          height={5}
          className="mt-2.5"
          markerTitle={`目标等级 ${gap.target}`}
        />

        {evidence && (
          <p className="mt-2 truncate text-[10px] leading-4 text-steel-500">JD：{evidence}</p>
        )}
      </div>

      <div className="min-w-[220px] flex-1 basis-[260px] max-w-[340px]">
        <RatingScale value={gap.current} onChange={onChange} />
        <div className="mt-1 flex justify-between font-mono text-[9px] text-steel-400">
          <span>未接触 / 0</span>
          <span>精通 / 4</span>
        </div>
      </div>
    </article>
  )
}
