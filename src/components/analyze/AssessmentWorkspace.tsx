import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Code2,
  MessagesSquare,
  Route,
  Server,
} from 'lucide-react'
import type { SkillCategory, SkillGap } from '../../types'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badges'
import { Stagger, StaggerItem } from '../motion/Stagger'
import { AssessmentItem } from './AssessmentItem'

const CATEGORY_ICONS: Record<SkillCategory, LucideIcon> = {
  前端开发: Code2,
  后端开发: Server,
  数据与算法: BarChart3,
  人工智能: BrainCircuit,
  通用能力: MessagesSquare,
}

export interface AssessmentGroup {
  category: SkillCategory
  gaps: SkillGap[]
}

export function AssessmentWorkspace({
  groups,
  evidenceById,
  onRate,
  onBack,
  onGenerate,
}: {
  groups: AssessmentGroup[]
  evidenceById: Map<string, string | undefined>
  onRate: (skillId: string, value: number) => void
  onBack: () => void
  onGenerate: () => void
}) {
  const [activeCategory, setActiveCategory] = useState<SkillCategory>(
    groups[0]?.category ?? '前端开发',
  )
  const activeIndex = Math.max(
    0,
    groups.findIndex((group) => group.category === activeCategory),
  )
  const activeGroup = groups[activeIndex] ?? groups[0]

  const highCount = groups.reduce(
    (sum, group) => sum + group.gaps.filter((gap) => gap.priority === '高').length,
    0,
  )
  const gapCount = groups.reduce(
    (sum, group) => sum + group.gaps.filter((gap) => gap.gap > 0).length,
    0,
  )
  const okCount = groups.reduce(
    (sum, group) => sum + group.gaps.filter((gap) => gap.gap === 0).length,
    0,
  )

  if (!activeGroup) return null

  return (
    <section className="overflow-hidden rounded-panel border border-line bg-white">
      <div className="border-b border-line px-3 pt-3 sm:px-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-steel-500">
              Honest self-check
            </p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
              <h2 className="text-[13px] font-semibold text-ink">逐项自评</h2>
              <span className="text-[9px] text-steel-500">宁低勿高 · 只影响本地计算</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="rose">高优先级 {highCount}</Badge>
            <Badge tone="amber">待提升 {gapCount}</Badge>
            <Badge tone="brand">已具备 {okCount}</Badge>
          </div>
        </div>

        <nav
          aria-label="技能分类"
          className="mt-2.5 flex gap-1 overflow-x-auto pb-0"
        >
          {groups.map((group) => {
            const Icon = CATEGORY_ICONS[group.category]
            const active = group.category === activeGroup.category
            const achieved = group.gaps.filter((gap) => gap.gap === 0).length
            return (
              <button
                key={group.category}
                type="button"
                onClick={() => setActiveCategory(group.category)}
                aria-pressed={active}
                className={`flex shrink-0 items-center gap-1.5 border-b-2 px-2 pb-2 pt-1 text-[10.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-action/25 ${
                  active
                    ? 'border-action font-semibold text-ink'
                    : 'border-transparent text-ink-muted hover:text-ink'
                }`}
              >
                <Icon
                  className={`h-3 w-3 ${active ? 'text-action' : 'text-steel-400'}`}
                  strokeWidth={1.8}
                />
                {group.category}
                <span className="font-mono text-[8px] font-normal text-steel-500">
                  {achieved}/{group.gaps.length}
                </span>
              </button>
            )
          })}
        </nav>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas/40 px-4 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[8.5px] text-steel-400">
            {String(activeIndex + 1).padStart(2, '0')}
          </span>
          <h3 className="text-[11.5px] font-semibold text-ink">{activeGroup.category}</h3>
          <span className="font-mono text-[8.5px] text-steel-500">
            {activeGroup.gaps.length} 项技能
          </span>
        </div>
        <span className="text-[9px] text-steel-500">
          按 JD 权重实时计算匹配度
        </span>
      </div>

      <Stagger key={activeGroup.category} inView={false} className="divide-y divide-line">
        {activeGroup.gaps.map((gap) => (
          <StaggerItem key={gap.skillId}>
            <AssessmentItem
              gap={gap}
              evidence={evidenceById.get(gap.skillId)}
              onChange={(value) => onRate(gap.skillId, value)}
            />
          </StaggerItem>
        ))}
      </Stagger>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas/30 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            disabled={activeIndex === 0}
            onClick={() => setActiveCategory(groups[activeIndex - 1].category)}
            icon={<ChevronLeft className="h-3.5 w-3.5" />}
          >
            上一组
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={activeIndex === groups.length - 1}
            onClick={() => setActiveCategory(groups[activeIndex + 1].category)}
          >
            下一组
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            返回要求
          </Button>
          <Button size="sm" onClick={onGenerate} icon={<Route className="h-3.5 w-3.5" />}>
            生成学习计划
          </Button>
        </div>
      </div>
    </section>
  )
}
