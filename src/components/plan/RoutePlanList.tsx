import { ExternalLink, Lightbulb } from 'lucide-react'
import type { AnalysisReport, LearningPathItem } from '../../types'
import { Badge, CategoryChip, PriorityBadge } from '../ui/Badges'
import { ScrollReveal } from '../motion/ScrollReveal'

function PlanItem({
  item,
  index,
  isLast,
}: {
  item: LearningPathItem
  index: number
  isLast: boolean
}) {
  const endWeek = item.startWeek + item.weeks - 1
  return (
    <li
      className={`relative px-4 py-5 sm:pl-10 sm:pr-5 ${isLast ? '' : 'border-b border-line'}`}
    >
      <span
        className="absolute left-0 top-[26px] hidden h-[7px] w-[7px] rounded-full border-2 border-brand-500 bg-white sm:block"
        aria-hidden="true"
      />
      {!isLast && (
        <span
          className="absolute bottom-0 left-[3px] top-[37px] hidden w-px bg-line sm:block"
          aria-hidden="true"
        />
      )}

      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-[10px] tabular-nums text-steel-400">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h4 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{item.name}</h4>
          <PriorityBadge priority={item.priority} />
          <Badge tone={item.level === 'must' ? 'brand' : 'steel'}>
            {item.level === 'must' ? '必须项' : '加分项'}
          </Badge>
        </div>
        <p className="font-mono text-[10px] text-steel-500">
          第 {item.startWeek}–{endWeek} 周
          <span className="mx-1.5 text-line-strong">|</span>
          {item.weeks} 周 · 约 {item.hours}h
        </p>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <CategoryChip category={item.category} />
        <span className="text-[10px] text-steel-500">缺口 {item.gap} 级</span>
      </div>

      <ol className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-3">
        {item.steps.map((step, stepIndex) => (
          <li key={step.title} className="border-l border-line pl-3">
            <p className="font-mono text-[9px] text-steel-400">0{stepIndex + 1}</p>
            <p className="mt-1 text-[11px] font-medium text-ink">{step.title}</p>
            <p className="mt-1 text-[11px] leading-5 text-ink-muted">{step.detail}</p>
          </li>
        ))}
      </ol>

      <div className="mt-4 flex gap-2.5 border-l-2 border-brand-300 bg-brand-50/50 px-3 py-2.5">
        <Lightbulb className="mt-0.5 h-3 w-3 shrink-0 text-brand-600" />
        <p className="text-[11px] leading-5 text-ink-soft">
          <span className="font-medium text-brand-700">实战建议</span>
          <span className="mx-1.5 text-line-strong">/</span>
          {item.projectIdea}
        </p>
      </div>

      {item.resources.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-baseline gap-x-5 gap-y-2 border-t border-line pt-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-steel-400">
            学习资源
          </span>
          {item.resources.map((resource) => (
            <span key={resource.title} className="inline-flex items-baseline gap-1.5 text-[11px]">
              <span className="font-mono text-[9px] uppercase text-steel-400">{resource.type}</span>
              {resource.url ? (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group inline-flex items-baseline gap-1 text-ink-muted underline decoration-line underline-offset-4 transition-colors hover:text-brand-700 hover:decoration-brand-300"
                >
                  {resource.title}
                  <ExternalLink className="h-2.5 w-2.5 shrink-0 text-steel-400 group-hover:text-brand-500" />
                </a>
              ) : (
                <span className="text-ink-muted">{resource.title}</span>
              )}
            </span>
          ))}
        </div>
      )}
    </li>
  )
}

export function RoutePlanList({ report }: { report: AnalysisReport }) {
  return (
    <ScrollReveal y={10}>
      <ol>
        {report.plan.map((item, index) => (
          <PlanItem
            key={item.skillId}
            item={item}
            index={index}
            isLast={index === report.plan.length - 1}
          />
        ))}
      </ol>
    </ScrollReveal>
  )
}
