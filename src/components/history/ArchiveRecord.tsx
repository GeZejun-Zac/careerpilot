import { ArrowUpRight, Clock3, Route, Trash2 } from 'lucide-react'
import type { AnalysisReport } from '../../types'
import { formatDate, formatDateTime } from '../../lib/format'
import { hrefFor } from '../../lib/router'
import { nodeState, STATE_DOT } from '../plan/GrowthTree'
import { Button } from '../ui/Button'
import { ArchiveScore } from './ArchiveScore'

export function ArchiveRecord({
  report,
  pendingDelete,
  onRequestDelete,
  onCancelDelete,
  onDelete,
}: {
  report: AnalysisReport
  pendingDelete: boolean
  onRequestDelete: () => void
  onCancelDelete: () => void
  onDelete: () => void
}) {
  const gapCount = report.gaps.filter((gap) => gap.gap > 0).length
  const mastered = report.gaps.length - gapCount
  const visibleSkills = report.gaps.slice(0, 6)
  const rest = report.gaps.length - visibleSkills.length

  return (
    <article className="card-hover group overflow-hidden rounded-panel border border-line bg-white hover:border-action/25">
      <a
        href={hrefFor(`/report/${report.id}`)}
        className="block p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-action/30 sm:p-5"
        aria-label={`查看 ${report.jobTitle} 的报告`}
      >
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-[10px] font-medium text-steel-500">
                {report.company || '未填写公司'}
              </span>
              <span className="h-2.5 w-px bg-line" />
              <span className="font-mono text-[9px] text-steel-500">
                {formatDate(report.createdAt)}
              </span>
              {report.isDemo && (
                <span className="rounded-[2px] border border-line bg-canvas/60 px-1.5 py-0.5 font-mono text-[8px] text-steel-500">
                  本地规则
                </span>
              )}
            </div>

            <h3 className="mt-1.5 truncate text-[16px] font-semibold tracking-[-0.02em] text-ink transition-colors group-hover:text-action sm:text-[17px]">
              {report.jobTitle}
            </h3>

            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-ink-muted">
              <span>{report.gaps.length} 项能力要求</span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-action" aria-hidden="true" />
                已具备 {mastered}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
                待提升 {gapCount}
              </span>
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {visibleSkills.map((gap) => (
                <span
                  key={gap.skillId}
                  title={`${gap.name} · ${
                    nodeState(gap) === 'mastered'
                      ? '已掌握'
                      : nodeState(gap) === 'learning'
                        ? '学习中'
                        : '未开始'
                  }`}
                  className="inline-flex items-center gap-1.5 rounded-[3px] border border-line bg-canvas/40 px-1.5 py-1 text-[9.5px] text-ink-soft"
                >
                  <span className={`h-1 w-1 rounded-full ${STATE_DOT[nodeState(gap)]}`} />
                  {gap.name}
                </span>
              ))}
              {rest > 0 && (
                <span className="inline-flex items-center rounded-[3px] border border-line bg-white px-1.5 py-1 font-mono text-[9px] text-steel-500">
                  +{rest}
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[9px] text-steel-500">
              <span className="inline-flex items-center gap-1.5">
                <Route className="h-3 w-3" strokeWidth={1.8} />
                {report.plan.length > 0 ? `${report.plan.length} 个成长任务` : '已满足全部要求'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-3 w-3" strokeWidth={1.8} />
                {report.totalWeeks} 周 · 约 {report.totalHours} 小时
              </span>
              <span className="hidden sm:inline">{formatDateTime(report.createdAt)}</span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-2">
            <ArchiveScore value={report.readiness} size={78} />
            <span className="inline-flex items-center gap-0.5 text-[9px] font-medium text-action">
              查看报告
              <ArrowUpRight className="h-2.5 w-2.5" strokeWidth={2} />
            </span>
          </div>
        </div>
      </a>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas/30 px-4 py-2 sm:px-5">
        <p className="font-mono text-[8.5px] text-steel-500">
          匹配度来自你的真实自评 · {report.providerLabel}
        </p>
        {pendingDelete ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[9px] text-rose-700">确认删除这份档案？</span>
            <Button size="sm" variant="danger" onClick={onDelete}>
              确认删除
            </Button>
            <Button size="sm" variant="ghost" onClick={onCancelDelete}>
              取消
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            onClick={onRequestDelete}
            icon={<Trash2 className="h-3 w-3" />}
          >
            删除
          </Button>
        )}
      </div>
    </article>
  )
}
