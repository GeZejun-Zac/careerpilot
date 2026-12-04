import { motion, useReducedMotion } from 'framer-motion'
import type { SkillGap } from '../types'
import { RATING_LABELS } from '../lib/gapAnalyzer'
import { EASE_OUT } from '../lib/motion'
import { AnimatedNumber } from './ui/AnimatedNumber'
import { ProgressBar } from './ui/ProgressBar'

const STATUS_STYLE: Record<
  SkillGap['status'],
  { dot: string; track: string; fill: string }
> = {
  已具备: { dot: 'bg-brand-600', track: 'bg-brand-100', fill: 'bg-brand-500' },
  接近达标: { dot: 'bg-steel-500', track: 'bg-steel-200', fill: 'bg-steel-500' },
  待提升: { dot: 'bg-amber-500', track: 'bg-amber-100', fill: 'bg-amber-500' },
  明显不足: { dot: 'bg-rose-500', track: 'bg-rose-100', fill: 'bg-rose-500' },
}

const STATUS_ORDER: SkillGap['status'][] = ['已具备', '接近达标', '待提升', '明显不足']

function scoreLabel(value: number) {
  if (value >= 80) return '匹配度较高，可以开始针对性准备面试。'
  if (value >= 60) return '已具备基础，补齐关键短板后更有竞争力。'
  if (value >= 40) return '存在明显差距，建议按计划逐项补强。'
  return '需要系统补强，先从高优先级技能开始。'
}

export function ReadinessPanel({
  gaps,
  readiness,
}: {
  gaps: SkillGap[]
  readiness: number
}) {
  const reduce = useReducedMotion()
  const totalWeight = gaps.reduce((sum, gap) => sum + gap.weight, 0)
  const counts = STATUS_ORDER.map((status) => ({
    status,
    count: gaps.filter((gap) => gap.status === status).length,
  }))

  return (
    <section className="overflow-hidden rounded-panel border border-line bg-white">
      <div className="flex flex-wrap">
        <div className="w-full border-b border-line p-4 sm:w-[198px] sm:border-b-0 sm:border-r sm:p-5">
          <p className="eyebrow">Match score</p>
          <div className="mt-2.5 flex items-end gap-1.5">
            <AnimatedNumber
              value={readiness}
              className="text-[40px] font-semibold leading-none tracking-[-0.05em] tabular-nums text-ink"
            />
            <span className="mb-1 font-mono text-xs text-steel-400">/100</span>
          </div>
          <ProgressBar value={readiness} height={3} className="mt-2.5" />
          <p className="mt-2.5 text-[10px] leading-5 text-ink-muted">{scoreLabel(readiness)}</p>
        </div>

        <div className="min-w-[250px] flex-1 p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[12px] font-medium text-ink">技能达成结构</p>
            <p className="font-mono text-[10px] text-steel-500">
              {gaps.length} 项要求 · 权重合计 {totalWeight.toFixed(1)}
            </p>
          </div>

          <div
            className="mt-3 flex h-2.5 w-full gap-[2px] overflow-hidden rounded-[2px]"
            role="img"
            aria-label={`岗位匹配度 ${readiness} / 100，已具备 ${counts[0].count} 项`}
          >
            {gaps.map((gap) => {
              const width = totalWeight === 0 ? 0 : (gap.weight / totalWeight) * 100
              const ratio = gap.target === 0 ? 0 : Math.min(1, gap.current / gap.target)
              const style = STATUS_STYLE[gap.status]
              return (
                <span
                  key={gap.skillId}
                  className={`relative h-full min-w-[3px] overflow-hidden ${style.track}`}
                  style={{ width: `${width}%` }}
                  title={`${gap.name} · 当前 ${RATING_LABELS[gap.current]} / 目标 ${RATING_LABELS[gap.target]}`}
                >
                  <motion.span
                    className={`absolute inset-y-0 left-0 ${style.fill}`}
                    initial={reduce ? false : { width: 0 }}
                    animate={{ width: `${ratio * 100}%` }}
                    transition={{ duration: reduce ? 0 : 0.55, ease: EASE_OUT }}
                  />
                </span>
              )
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {counts.map(({ status, count }) => (
              <span
                key={status}
                className="inline-flex items-center gap-1.5 text-[10px] text-ink-muted"
              >
                <span className={`h-1.5 w-1.5 rounded-[1px] ${STATUS_STYLE[status].dot}`} />
                {status}
                <span className="font-mono text-steel-500">{count}</span>
              </span>
            ))}
          </div>

          <p className="mt-3 text-[10px] leading-5 text-steel-500">
            每一段的宽度代表该技能在 JD 中的权重，实色部分为当前达成比例。调整自评后实时更新。
          </p>
        </div>
      </div>
    </section>
  )
}
