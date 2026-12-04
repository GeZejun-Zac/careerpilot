import type { ReactNode } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  FileText,
} from 'lucide-react'
import type { AnalysisReport, SkillGap } from '../types'
import { RATING_LABELS } from '../lib/gapAnalyzer'
import { formatDateTime } from '../lib/format'
import {
  Badge,
  CategoryChip,
  DemoBadge,
  StatusBadge,
} from './ui/Badges'
import { DemoNotice } from './DemoNotice'
import { AnimatedNumber } from './ui/AnimatedNumber'
import { ProgressBar } from './ui/ProgressBar'
import { ScrollReveal } from './motion/ScrollReveal'
import { ResultOverview } from './ResultOverview'
import { LearningPathExplorer } from './plan/LearningPathExplorer'

const PRIORITY_RANK: Record<SkillGap['priority'], number> = {
  高: 0,
  中: 1,
  低: 2,
  '—': 3,
}

function GapRow({ gap }: { gap: SkillGap }) {
  return (
    <div className="grid gap-3 px-4 py-3.5 sm:items-center sm:gap-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_104px_56px] sm:px-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="mr-1 truncate text-[12px] font-medium text-ink">{gap.name}</p>
          <CategoryChip category={gap.category} />
          <Badge tone={gap.level === 'must' ? 'brand' : 'steel'}>
            {gap.level === 'must' ? '必须项' : '加分项'}
          </Badge>
        </div>
      </div>

      <div className="max-w-[260px]">
        <ProgressBar
          value={(gap.current / 4) * 100}
          marker={(gap.target / 4) * 100}
          height={3}
          markerTitle={`目标等级 ${gap.target}`}
        />
        <div className="mt-1.5 flex items-center justify-between gap-3 font-mono text-[9px] text-steel-500">
          <span>{RATING_LABELS[gap.current]}</span>
          <span>目标 {gap.target} · {RATING_LABELS[gap.target]}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 md:justify-start">
        <StatusBadge status={gap.status} />
        <span className="font-mono text-[10px] text-steel-500 md:hidden">
          权重 {gap.weight.toFixed(2)}
        </span>
      </div>

      <span className="hidden text-right font-mono text-[10px] tabular-nums text-steel-500 md:block">
        {gap.weight.toFixed(2)}
      </span>
    </div>
  )
}

export function ReportView({
  report,
  actions,
  savedNote = false,
}: {
  report: AnalysisReport
  actions?: ReactNode
  savedNote?: boolean
}) {
  const gaps = [...report.gaps].sort((a, b) => {
    const rank = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
    if (rank !== 0) return rank
    if (a.gap !== b.gap) return b.gap - a.gap
    return b.weight - a.weight
  })
  const notReadyCount = report.gaps.filter((gap) => gap.gap > 0).length
  const readyCount = report.gaps.length - notReadyCount

  return (
    <div>
      <ScrollReveal>
        <section className="overflow-hidden rounded-panel border border-line bg-white">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_248px]">
          <div className="min-w-0 p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              {report.isDemo ? (
                <DemoBadge />
              ) : (
                <Badge tone="brand">真实 AI 分析</Badge>
              )}
              <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-steel-500">
                {report.providerLabel}
              </span>
              <span className="h-3 w-px bg-line" />
              <span className="font-mono text-[9px] text-steel-500">
                {formatDateTime(report.createdAt)}
              </span>
            </div>

            <h2 className="mt-3 text-[24px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[28px]">
              {report.jobTitle}
            </h2>
            <p className="mt-1.5 text-[11px] text-ink-muted">
              {report.company || '目标公司'} · 基于 {report.providerLabel} 生成
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-0 border-t border-line pt-0 sm:grid-cols-4">
              {[
                { label: '技能要求', value: `${report.gaps.length} 项` },
                { label: '待提升', value: `${notReadyCount} 项` },
                { label: '计划周期', value: `${report.totalWeeks} 周` },
                { label: '预计投入', value: `${report.totalHours} 小时` },
              ].map((stat, index) => (
                <div
                  key={stat.label}
                  className={`py-3.5 pr-4 ${index > 0 ? 'sm:border-l sm:border-line sm:pl-4' : ''} ${
                    index % 2 === 1 ? 'border-l border-line pl-4 sm:pl-4' : ''
                  }`}
                >
                  <dd className="text-[16px] font-semibold tabular-nums tracking-[-0.02em] text-ink">
                    {stat.value}
                  </dd>
                  <dt className="mt-0.5 text-[9px] text-steel-500">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className="border-t border-line bg-canvas/50 p-4 sm:p-6 lg:border-l lg:border-t-0">
            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-steel-500">
              Match score / 岗位匹配度
            </p>
            <div className="mt-2 flex items-end gap-1.5">
              <AnimatedNumber
                value={report.readiness}
                className="text-[46px] font-semibold leading-none tracking-[-0.045em] tabular-nums text-ink"
              />
              <span className="mb-1.5 font-mono text-[11px] text-steel-400">/ 100</span>
            </div>
            <ProgressBar value={report.readiness} height={3} className="mt-3" />
            <p className="mt-2 text-[9px] leading-4 text-steel-500">
              按 JD 中每项技能的权重加权计算，仅用于定位学习优先级。
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 font-mono text-[9px] text-steel-500">
              <span>已具备 {readyCount}</span>
              <span>待提升 {notReadyCount}</span>
            </div>
          </div>
        </div>

        {(actions || savedNote) && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas/40 px-4 py-2.5 sm:px-6">
            <div>
              {savedNote && (
                <p className="flex items-center gap-1.5 text-[10px] text-brand-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  报告已自动保存到本地历史记录（浏览器 localStorage）
                </p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        )}
      </section>
      </ScrollReveal>

      <ScrollReveal>
        <ResultOverview report={report} />
      </ScrollReveal>

      <ScrollReveal>
        <section className="mt-4 overflow-hidden rounded-panel border border-line bg-white">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-[9px] text-steel-400">02</span>
            <div>
              <h3 className="text-[13px] font-semibold text-ink">技能差距明细</h3>
              <p className="mt-0.5 text-[10px] text-ink-muted">
                按优先级排序，竖向刻度线标记目标等级。
              </p>
            </div>
          </div>
          <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-steel-500">
            {report.gaps.length} items
          </span>
        </div>

        <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_104px_56px] gap-5 border-b border-line bg-canvas/50 px-5 py-2 font-mono text-[9px] uppercase tracking-[0.08em] text-steel-500 md:grid">
          <span>技能</span>
          <span>当前 / 目标</span>
          <span>状态</span>
          <span className="text-right">权重</span>
        </div>

        <div className="divide-y divide-line">
          {gaps.map((gap) => (
            <GapRow key={gap.skillId} gap={gap} />
          ))}
        </div>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section className="mt-4 overflow-hidden rounded-panel border border-line bg-white">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-[9px] text-steel-400">03</span>
              <div>
                <h3 className="text-[13px] font-semibold text-ink">个性化学习路线 · 成长记忆树</h3>
                <p className="mt-0.5 text-[10px] text-ink-muted">
                  以目标岗位为根节点展开能力模块与技能节点，点击节点查看学习建议与练习内容。
                </p>
              </div>
            </div>
            <p className="font-mono text-[9px] text-steel-500">
              合计 {report.totalWeeks} 周 · 约 {report.totalHours} 小时
            </p>
          </div>

          <LearningPathExplorer report={report} />
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <details className="group mt-4 overflow-hidden rounded-panel border border-line bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[11px] font-medium text-ink-muted transition-colors hover:text-ink sm:px-5 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-steel-400">04</span>
            <FileText className="h-3.5 w-3.5 text-steel-400" />
            查看 JD 原文
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-steel-400 transition group-open:rotate-180" />
        </summary>
        <pre className="max-h-80 overflow-auto whitespace-pre-wrap border-t border-line bg-canvas/40 px-4 py-4 font-sans text-[11px] leading-6 text-ink-muted sm:px-5">
          {report.jdText}
        </pre>
        </details>
      </ScrollReveal>

      <ScrollReveal>
        <DemoNotice className="mt-4" />
      </ScrollReveal>
    </div>
  )
}
