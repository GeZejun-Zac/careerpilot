import { CheckCircle2, Compass, Route, Target, TrendingUp } from 'lucide-react'
import type { AnalysisReport, SkillGap } from '../types'
import { CATEGORY_STYLES } from '../data/skills'
import { Stagger, StaggerItem } from './motion/Stagger'

const PRIORITY_RANK: Record<SkillGap['priority'], number> = {
  高: 0,
  中: 1,
  低: 2,
  '—': 3,
}

const LEVEL_RANK = { must: 0, preferred: 1 } as const

function ModuleHeader({
  icon: Icon,
  index,
  title,
  meta,
}: {
  icon: typeof Target
  index: string
  title: string
  meta: string
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-[5px] border border-line bg-canvas/60 text-action">
          <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
        </span>
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-steel-400">{index}</p>
          <h3 className="text-[12.5px] font-semibold text-ink">{title}</h3>
        </div>
      </div>
      <span className="shrink-0 font-mono text-[9px] text-steel-500">{meta}</span>
    </div>
  )
}

function RequirementTag({ requirement }: { requirement: AnalysisReport['requirements'][number] }) {
  const style = CATEGORY_STYLES[requirement.category]
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-line bg-white px-1.5 py-1 text-[10px] text-ink-muted">
      <span className={`h-1 w-1 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
      {requirement.name}
      <span className="font-mono text-[8px] text-steel-400">
        {requirement.level === 'must' ? '必' : '加'}
      </span>
    </span>
  )
}

function GapTag({ gap }: { gap: SkillGap }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[3px] border px-1.5 py-1 text-[10px] ${
        gap.priority === '高'
          ? 'border-rose-200/70 bg-rose-50/50 text-ink'
          : 'border-line bg-white text-ink-muted'
      }`}
    >
      {gap.name}
      <span className="font-mono text-[8px] text-steel-500">差 {gap.gap} 级</span>
    </span>
  )
}

export function ResultOverview({ report }: { report: AnalysisReport }) {
  const requirements = [...report.requirements].sort((a, b) => {
    const level = LEVEL_RANK[a.level] - LEVEL_RANK[b.level]
    if (level !== 0) return level
    return b.weight - a.weight
  })
  const mustCount = report.requirements.filter((item) => item.level === 'must').length
  const mastered = report.gaps.filter((gap) => gap.gap === 0)
  const toImprove = report.gaps
    .filter((gap) => gap.gap > 0)
    .sort((a, b) => {
      const rank = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
      if (rank !== 0) return rank
      if (b.gap !== a.gap) return b.gap - a.gap
      return b.weight - a.weight
    })
  const planHead = report.plan.slice(0, 2)
  const firstProject = report.plan.find((item) => item.projectIdea)?.projectIdea
  const visibleRequirements = requirements.slice(0, 9)
  const visibleGaps = toImprove.slice(0, 7)

  return (
    <section className="mt-4 overflow-hidden rounded-panel border border-line bg-white">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-[9px] text-steel-400">01</span>
          <div>
            <h3 className="text-[13px] font-semibold text-ink">结果总览</h3>
            <p className="mt-0.5 text-[10px] text-ink-muted">
              岗位要求、真实自评与成长建议，全部来自本次分析。
            </p>
          </div>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-steel-500">
          evidence based
        </span>
      </div>

      <div className="grid gap-px bg-line md:grid-cols-2">
        <article className="bg-white p-4 sm:p-5">
          <ModuleHeader
            icon={Target}
            index="A / Requirements"
            title="岗位核心要求"
            meta={`${requirements.length} 项 · 必须 ${mustCount}`}
          />
          <Stagger className="mt-3 flex flex-wrap gap-1.5">
            {visibleRequirements.map((requirement) => (
              <StaggerItem key={requirement.skillId}>
                <RequirementTag requirement={requirement} />
              </StaggerItem>
            ))}
            {requirements.length > visibleRequirements.length && (
              <StaggerItem>
                <span className="inline-flex items-center rounded-[3px] border border-dashed border-line px-1.5 py-1 font-mono text-[9px] text-steel-500">
                  +{requirements.length - visibleRequirements.length} 项
                </span>
              </StaggerItem>
            )}
          </Stagger>
          <p className="mt-3 border-t border-line pt-2 text-[9px] leading-4 text-steel-400">
            必须项按 JD 权重排序；逐项原文依据可在下方技能差距明细中核对。
          </p>
        </article>

        <article className="bg-white p-4 sm:p-5">
          <ModuleHeader
            icon={CheckCircle2}
            index="B / Mastered"
            title="已掌握技能"
            meta={`${mastered.length} / ${report.gaps.length} 项达标`}
          />
          {mastered.length > 0 ? (
            <Stagger className="mt-3 flex flex-wrap gap-1.5">
              {mastered.map((gap) => (
                <StaggerItem key={gap.skillId}>
                  <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-action/20 bg-action/[0.05] px-1.5 py-1 text-[10px] text-ink">
                    <span className="h-1 w-1 rounded-full bg-action" aria-hidden="true" />
                    {gap.name}
                    <span className="font-mono text-[8px] text-steel-500">已达标</span>
                  </span>
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <p className="mt-3 rounded-[5px] border border-dashed border-line bg-canvas/30 px-2.5 py-3 text-[10.5px] leading-5 text-ink-muted">
              本次自评还没有完全达标的技能。这不是问题，先把待提升清单里优先级最高的一项做成小作品，比平均用力更有效。
            </p>
          )}
          <p className="mt-3 border-t border-line pt-2 text-[9px] leading-4 text-steel-400">
            达标表示当前自评已达到该岗位要求的目标等级，不代表面试结果。
          </p>
        </article>

        <article className="bg-white p-4 sm:p-5">
          <ModuleHeader
            icon={TrendingUp}
            index="C / To improve"
            title="待提升技能"
            meta={`${toImprove.length} 项 · 按优先级`}
          />
          {toImprove.length > 0 ? (
            <Stagger className="mt-3 flex flex-wrap gap-1.5">
              {visibleGaps.map((gap) => (
                <StaggerItem key={gap.skillId}>
                  <GapTag gap={gap} />
                </StaggerItem>
              ))}
              {toImprove.length > visibleGaps.length && (
                <StaggerItem>
                  <span className="inline-flex items-center rounded-[3px] border border-dashed border-line px-1.5 py-1 font-mono text-[9px] text-steel-500">
                    +{toImprove.length - visibleGaps.length} 项
                  </span>
                </StaggerItem>
              )}
            </Stagger>
          ) : (
            <p className="mt-3 rounded-[5px] border border-dashed border-line bg-canvas/30 px-2.5 py-3 text-[10.5px] leading-5 text-ink-muted">
              当前没有待提升技能。可以保持练习节奏，并把已有项目整理成可讲述的作品案例。
            </p>
          )}
          <p className="mt-3 border-t border-line pt-2 text-[9px] leading-4 text-steel-400">
            缺口 = 岗位目标等级 − 你的自评等级；高优先级同时考虑 JD 权重。
          </p>
        </article>

        <article className="bg-white p-4 sm:p-5">
          <ModuleHeader
            icon={Compass}
            index="D / Next move"
            title="个性化成长建议"
            meta={report.plan.length > 0 ? `${report.plan.length} 个学习任务` : '保持与复盘'}
          />
          {planHead.length > 0 ? (
            <div className="mt-3 space-y-2.5">
              <div className="border-l-2 border-action/40 bg-action/[0.04] px-2.5 py-2">
                <p className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-action">
                  <Route className="h-2.5 w-2.5" strokeWidth={2} />
                  先补齐什么
                </p>
                <ul className="mt-1.5 space-y-1">
                  {planHead.map((item) => {
                    const endWeek = item.startWeek + item.weeks - 1
                    return (
                      <li key={item.skillId} className="text-[10.5px] leading-5 text-ink-soft">
                        <span className="font-medium text-ink">{item.name}</span>
                        <span className="mx-1.5 text-line-strong">/</span>
                        第 {item.startWeek}–{endWeek} 周 · 约 {item.hours}h
                      </li>
                    )
                  })}
                </ul>
              </div>
              {firstProject && (
                <p className="text-[10.5px] leading-5 text-ink-muted">
                  <span className="font-medium text-ink">拿得出手的练习：</span>
                  {firstProject}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-[10.5px] leading-5 text-ink-muted">
              所有要求都已达标。下一步不是继续堆课程，而是把项目讲清楚：问题、取舍、结果和复盘各准备一段。
            </p>
          )}
          <p className="mt-3 border-t border-line pt-2 text-[9px] leading-4 text-steel-400">
            建议由本地规则引擎按缺口与权重生成，可随时回到自评调整。
          </p>
        </article>
      </div>
    </section>
  )
}
