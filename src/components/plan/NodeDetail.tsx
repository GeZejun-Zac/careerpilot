import {
  BookOpen,
  ExternalLink,
  GitFork,
  Lightbulb,
  ListChecks,
  Quote,
  Target,
} from 'lucide-react'
import type { LearningPathItem, SkillGap } from '../../types'
import { SKILL_BY_ID } from '../../data/skills'
import { SKILL_PREREQUISITES } from '../../data/skillPrerequisites'
import { RATING_LABELS } from '../../lib/gapAnalyzer'
import { Badge, CategoryChip, PriorityBadge } from '../ui/Badges'
import { ProgressBar } from '../ui/ProgressBar'
import { nodeState, STATE_DOT, type NodeState } from './GrowthTree'

const STATE_META: Record<NodeState, { label: string; className: string }> = {
  mastered: { label: '已掌握', className: 'border-action/25 bg-action/[0.08] text-action' },
  learning: { label: '学习中', className: 'border-amber-200 bg-amber-50 text-amber-700' },
  todo: { label: '未开始', className: 'border-line bg-canvas text-steel-600' },
}

export function NodeDetail({
  gap,
  plan,
  priority,
  gaps,
  onSelect,
}: {
  gap: SkillGap
  plan?: LearningPathItem
  priority: boolean
  gaps: SkillGap[]
  onSelect?: (skillId: string) => void
}) {
  const state = nodeState(gap)
  const meta = STATE_META[state]
  const definition = SKILL_BY_ID[gap.skillId]
  const resources = plan?.resources?.length ? plan.resources : (definition?.resources ?? [])
  const endWeek = plan ? plan.startWeek + plan.weeks - 1 : 0
  const prerequisites = (SKILL_PREREQUISITES[gap.skillId] ?? []).map((skillId) => {
    const prerequisiteGap = gaps.find((item) => item.skillId === skillId)
    return {
      skillId,
      name: SKILL_BY_ID[skillId]?.name ?? skillId,
      gap: prerequisiteGap,
      state: prerequisiteGap ? nodeState(prerequisiteGap) : null,
    }
  })

  return (
    <aside className="rounded-panel border border-line bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-steel-500">
            Skill detail
          </p>
          <h3 className="mt-1.5 truncate text-[17px] font-semibold tracking-[-0.02em] text-ink">
            {gap.name}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <CategoryChip category={gap.category} />
            <Badge tone={gap.level === 'must' ? 'brand' : 'steel'}>
              {gap.level === 'must' ? '必须项' : '加分项'}
            </Badge>
            {gap.gap > 0 && <PriorityBadge priority={gap.priority} />}
          </div>
        </div>
        <span
          className={`shrink-0 rounded-[3px] border px-2 py-0.5 text-[9px] font-medium ${meta.className}`}
        >
          {meta.label}
        </span>
      </div>

      {priority && gap.gap > 0 && (
        <p className="mt-2.5 flex items-center gap-1.5 text-[9.5px] font-medium text-action">
          <span className="h-1 w-1 rounded-full bg-action" />
          推荐优先学习：缺口与 JD 权重综合排序靠前
        </p>
      )}

      <div className="mt-3.5 rounded-[6px] border border-line bg-canvas/40 p-3">
        <div className="flex items-baseline justify-between gap-2 font-mono text-[9px] text-steel-500">
          <span>当前 · {RATING_LABELS[gap.current]}</span>
          <span>目标 · {RATING_LABELS[gap.target]}</span>
        </div>
        <ProgressBar
          value={(gap.current / 4) * 100}
          marker={(gap.target / 4) * 100}
          height={4}
          className="mt-2"
          markerTitle={`目标等级 ${gap.target}`}
        />
        <p className="mt-2 text-[9.5px] text-steel-500">
          {gap.gap === 0
            ? '已达到目标等级，保持练习即可。'
            : `还差 ${gap.gap} 级 · JD 权重 ${gap.weight.toFixed(2)}`}
        </p>
      </div>

      {definition && (
        <div className="mt-3.5 border-t border-line pt-3">
          <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-steel-500">
            <Target className="h-3 w-3 text-steel-400" strokeWidth={1.8} />
            学习目标
          </p>
          <p className="mt-1.5 text-[10.5px] leading-5 text-ink-soft">{definition.focus}</p>
          <p className="mt-1.5 font-mono text-[8.5px] text-steel-400">
            目标等级 · {RATING_LABELS[gap.target]} / 4
          </p>
        </div>
      )}

      {plan && (
        <div className="mt-3 grid grid-cols-3 divide-x divide-line border border-line text-center">
          {[
            { label: '排期', value: `第 ${plan.startWeek}–${endWeek} 周` },
            { label: '周期', value: `${plan.weeks} 周` },
            { label: '投入', value: `约 ${plan.hours}h` },
          ].map((item) => (
            <div key={item.label} className="px-1.5 py-2">
              <p className="truncate text-[10px] font-medium tabular-nums text-ink">{item.value}</p>
              <p className="mt-0.5 text-[8.5px] text-steel-500">{item.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 border-t border-line pt-3">
        <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-steel-500">
          <ListChecks className="h-3 w-3 text-steel-400" strokeWidth={1.8} />
          练习建议
        </p>
        {plan ? (
          <ol className="mt-2.5 space-y-2.5">
            {plan.steps.map((step, index) => (
              <li key={step.title} className="border-l border-line pl-2.5">
                <p className="font-mono text-[8.5px] text-steel-400">
                  0{index + 1} · {step.title}
                </p>
                <p className="mt-0.5 text-[10.5px] leading-5 text-ink-muted">{step.detail}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-[10.5px] leading-5 text-ink-muted">
            该技能已达到目标等级。建议用一个小项目保持手感
            {definition ? `：${definition.focus}。` : '，并在面试前回顾项目细节。'}
          </p>
        )}
      </div>

      {plan && (
        <div className="mt-3 flex gap-2 border-l-2 border-action/40 bg-action/[0.05] px-2.5 py-2">
          <Lightbulb className="mt-0.5 h-3 w-3 shrink-0 text-action" strokeWidth={1.9} />
          <p className="text-[10px] leading-5 text-ink-soft">
            <span className="font-medium text-action">实战项目</span>
            <span className="mx-1.5 text-line-strong">/</span>
            {plan.projectIdea}
          </p>
        </div>
      )}

      <div className="mt-3.5 border-t border-line pt-3">
        <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-steel-500">
          <GitFork className="h-3 w-3 text-steel-400" strokeWidth={1.8} />
          建议前置技能
        </p>
        {prerequisites.length > 0 ? (
          <>
            <p className="mt-1 text-[8.5px] leading-4 text-steel-400">
              仅表示推荐的学习顺序，不代表你的掌握进度。
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {prerequisites.map((prerequisite) => {
                const accessible = Boolean(prerequisite.gap)
                const content = (
                  <>
                    <span
                      className={`h-1 w-1 shrink-0 rounded-full ${
                        prerequisite.state ? STATE_DOT[prerequisite.state] : 'bg-steel-300'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-[9.5px] text-ink">{prerequisite.name}</span>
                    <span className="font-mono text-[8px] text-steel-400">
                      {prerequisite.state ? STATE_META[prerequisite.state].label : '未在本 JD'}
                    </span>
                  </>
                )
                return accessible && onSelect ? (
                  <button
                    key={prerequisite.skillId}
                    type="button"
                    onClick={() => onSelect(prerequisite.skillId)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-line bg-white px-1.5 py-1 transition-colors hover:border-action/35 hover:bg-canvas/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/25"
                    title={`查看 ${prerequisite.name}`}
                  >
                    {content}
                  </button>
                ) : (
                  <span
                    key={prerequisite.skillId}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-dashed border-line px-1.5 py-1"
                  >
                    {content}
                  </span>
                )
              })}
            </div>
          </>
        ) : (
          <>
            <p className="mt-1 text-[8.5px] leading-4 text-steel-400">
              仅表示推荐的学习顺序，不代表你的掌握进度。
            </p>
            <p className="mt-1.5 text-[10px] leading-5 text-steel-500">
              无硬性前置，可以直接从这项技能开始。
            </p>
          </>
        )}
      </div>

      {plan?.jdHint && (
        <div className="mt-3 rounded-[5px] border border-line px-2.5 py-2">
          <p className="flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-steel-500">
            <Quote className="h-2.5 w-2.5" strokeWidth={2} />
            JD 原文依据
          </p>
          <p className="mt-1 line-clamp-3 text-[10px] leading-5 text-ink-muted">
            「{plan.jdHint}」
          </p>
        </div>
      )}

      {resources.length > 0 && (
        <div className="mt-3 border-t border-line pt-3">
          <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-steel-500">
            <BookOpen className="h-3 w-3 text-steel-400" strokeWidth={1.8} />
            学习资源
          </p>
          <ul className="mt-2 space-y-1.5">
            {resources.slice(0, 4).map((resource) => (
              <li key={resource.title} className="text-[10px] leading-4">
                <span className="mr-1.5 font-mono text-[8.5px] uppercase text-steel-400">
                  {resource.type}
                </span>
                {resource.url ? (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group inline-flex items-baseline gap-1 text-ink-muted underline decoration-line underline-offset-4 transition-colors hover:text-action hover:decoration-action/40"
                  >
                    {resource.title}
                    <ExternalLink className="h-2.5 w-2.5 shrink-0 text-steel-400 group-hover:text-action" />
                  </a>
                ) : (
                  <span className="text-ink-muted">{resource.title}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 border-t border-line pt-2.5 text-[8.5px] leading-4 text-steel-400">
        节点状态来自你的技能自评与本地规则引擎，仅用于定位学习优先级。
      </p>
    </aside>
  )
}
