import type { ReactNode } from 'react'
import { CATEGORY_STYLES } from '../../data/skills'
import type { RequirementLevel, SkillCategory, SkillGap } from '../../types'

type Tone = 'brand' | 'steel' | 'amber' | 'rose' | 'neutral'

const TONES: Record<Tone, string> = {
  brand: 'border-brand-200 bg-brand-50 text-brand-700',
  steel: 'border-steel-200 bg-steel-50 text-steel-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  rose: 'border-rose-200 bg-rose-50 text-rose-700',
  neutral: 'border-line bg-white text-ink-muted',
}

export function Badge({
  tone = 'neutral',
  children,
  className = '',
}: {
  tone?: Tone
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 text-[10px] font-medium leading-4 ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

export function CategoryChip({ category }: { category: SkillCategory }) {
  const style = CATEGORY_STYLES[category]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[3px] border px-1.5 py-0.5 text-[10px] font-medium leading-4 ${style.chip}`}
    >
      <span className={`h-1 w-1 rounded-full ${style.dot}`} />
      {category}
    </span>
  )
}

export function GapCategorySummary({
  gaps,
  limit = 3,
  children,
}: {
  gaps: SkillGap[]
  limit?: number
  children?: ReactNode
}) {
  const seen = new Set<SkillCategory>()
  const samples: SkillGap[] = []
  for (const gap of gaps) {
    if (samples.length >= limit) break
    if (seen.has(gap.category)) continue
    seen.add(gap.category)
    samples.push(gap)
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {samples.map((gap) => (
        <CategoryChip key={gap.skillId} category={gap.category} />
      ))}
      {gaps.length > samples.length && (
        <span className="rounded-[3px] border border-line bg-white px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
          +{gaps.length - samples.length}
        </span>
      )}
      {children}
    </div>
  )
}

export function LevelBadge({ level }: { level: RequirementLevel }) {
  return level === 'must' ? (
    <Badge tone="brand">必须项</Badge>
  ) : (
    <Badge tone="steel">加分项</Badge>
  )
}

const PRIORITY_TONE: Record<SkillGap['priority'], Tone> = {
  高: 'rose',
  中: 'amber',
  低: 'steel',
  '—': 'neutral',
}

export function PriorityBadge({ priority }: { priority: SkillGap['priority'] }) {
  return (
    <Badge tone={PRIORITY_TONE[priority]}>
      {priority === '—' ? '无缺口' : `${priority}优先级`}
    </Badge>
  )
}

const STATUS_TONE: Record<SkillGap['status'], Tone> = {
  已具备: 'brand',
  接近达标: 'steel',
  待提升: 'amber',
  明显不足: 'rose',
}

export function StatusBadge({ status }: { status: SkillGap['status'] }) {
  return <Badge tone={STATUS_TONE[status]}>{status}</Badge>
}

export function DemoBadge() {
  return (
    <span
      title="本页面使用本地规则引擎，未调用真实大模型 API"
      className="inline-flex items-center gap-1.5 rounded-[3px] border border-line bg-white px-1.5 py-0.5 text-[10px] font-medium leading-4 text-ink-muted"
    >
      <span className="h-1 w-1 rounded-full bg-brand-500" />
      本地演示模式
    </span>
  )
}
