import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, GitBranch, MousePointerClick, Route } from 'lucide-react'
import type { AnalysisReport } from '../../types'
import { EASE_OUT } from '../../lib/motion'
import { GrowthTree, nodeState, STATE_DOT } from './GrowthTree'
import { NodeDetail } from './NodeDetail'
import { RoutePlanList } from './RoutePlanList'

function defaultSelection(report: AnalysisReport): string {
  const planItem = report.plan.find((item) =>
    report.gaps.some((gap) => gap.skillId === item.skillId),
  )
  if (planItem) return planItem.skillId
  return report.gaps.find((gap) => gap.gap > 0)?.skillId ?? report.gaps[0]?.skillId ?? ''
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-1.5 w-1.5 rounded-full ${className}`} aria-hidden="true" />
      {label}
    </span>
  )
}

export function LearningPathExplorer({ report }: { report: AnalysisReport }) {
  const reduce = useReducedMotion()
  const [view, setView] = useState<'tree' | 'route'>('tree')
  const [selectedId, setSelectedId] = useState(() => defaultSelection(report))
  const gaps = report.gaps

  const planMap = useMemo(
    () => new Map(report.plan.map((item) => [item.skillId, item])),
    [report.plan],
  )
  const priorityIds = useMemo(() => {
    const high = report.plan.filter((item) => item.priority === '高')
    const list = high.length > 0 ? high : report.plan.slice(0, 1)
    return new Set(list.map((item) => item.skillId))
  }, [report.plan])
  const counts = useMemo(
    () => ({
      mastered: gaps.filter((gap) => nodeState(gap) === 'mastered').length,
      learning: gaps.filter((gap) => nodeState(gap) === 'learning').length,
      todo: gaps.filter((gap) => nodeState(gap) === 'todo').length,
    }),
    [gaps],
  )

  useEffect(() => {
    if (gaps.length > 0 && !gaps.some((gap) => gap.skillId === selectedId)) {
      setSelectedId(defaultSelection(report))
    }
  }, [gaps, report, selectedId])

  if (gaps.length === 0) {
    return (
      <p className="px-4 py-6 text-[11px] text-ink-muted sm:px-5">
        这份报告没有可展开的技能节点，返回上一步补充技能自评后再生成。
      </p>
    )
  }

  const selectedGap = gaps.find((gap) => gap.skillId === selectedId) ?? gaps[0]
  const selectedPlan = planMap.get(selectedGap.skillId)
  const selectedPriority = priorityIds.has(selectedGap.skillId)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[9.5px] text-steel-500">
          <LegendDot className={STATE_DOT.mastered} label={`已掌握 ${counts.mastered}`} />
          <LegendDot className={STATE_DOT.learning} label={`学习中 ${counts.learning}`} />
          <LegendDot className={STATE_DOT.todo} label={`未开始 ${counts.todo}`} />
          <span className="inline-flex items-center gap-1.5">
            <span className="rounded-[2px] bg-action px-1 py-px text-[8px] font-medium leading-3 text-white">
              优先
            </span>
            推荐优先学习
          </span>
        </div>

        <div
          className="inline-flex rounded-[7px] border border-line bg-canvas/70 p-0.5"
          role="group"
          aria-label="切换学习路线视图"
        >
          <button
            type="button"
            onClick={() => setView('tree')}
            aria-pressed={view === 'tree'}
            className={`inline-flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 text-[10px] transition-colors ${
              view === 'tree'
                ? 'bg-white font-medium text-ink shadow-sm'
                : 'text-steel-500 hover:text-ink'
            }`}
          >
            <GitBranch className="h-3 w-3" strokeWidth={1.9} />
            记忆树
          </button>
          <button
            type="button"
            onClick={() => setView('route')}
            aria-pressed={view === 'route'}
            disabled={report.plan.length === 0}
            className={`inline-flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 text-[10px] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              view === 'route'
                ? 'bg-white font-medium text-ink shadow-sm'
                : 'text-steel-500 hover:text-ink'
            }`}
          >
            <Route className="h-3 w-3" strokeWidth={1.9} />
            路线视图
          </button>
        </div>
      </div>

      {report.plan.length === 0 && (
        <div className="flex items-start gap-2.5 border-b border-line bg-action/[0.04] px-4 py-3 sm:px-5">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-action" />
          <div>
            <p className="text-[11px] font-medium text-ink">你已满足当前 JD 的全部技能要求</p>
            <p className="mt-0.5 text-[10px] leading-5 text-ink-muted">
              记忆树展示了全部能力节点。建议保持每周练习节奏，针对简历与项目经历做复盘，并围绕岗位方向准备面试项目讲解。
            </p>
          </div>
        </div>
      )}

      <div className="p-4 sm:p-5">
        <AnimatePresence mode="wait" initial={false}>
          {view === 'tree' ? (
            <motion.div
              key="tree"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0 : 0.24, ease: EASE_OUT }}
              className="grid gap-5 min-[1280px]:grid-cols-[minmax(0,1fr)_312px] min-[1280px]:items-start"
            >
              <div className="min-w-0">
                <GrowthTree
                  report={report}
                  selectedId={selectedGap.skillId}
                  priorityIds={priorityIds}
                  onSelect={setSelectedId}
                />
                <p className="mt-3 flex items-center gap-1.5 text-[9px] text-steel-500 lg:hidden">
                  <MousePointerClick className="h-3 w-3" strokeWidth={1.8} />
                  点击节点查看技能详情、学习目标与练习建议。
                </p>
                <p className="mt-3 hidden items-center gap-1.5 text-[9px] text-steel-500 lg:flex">
                  <MousePointerClick className="h-3 w-3" strokeWidth={1.8} />
                  点击节点查看详情；拖动画布平移、滚轮缩放，选中节点会高亮所在分支。
                </p>
              </div>
              <div className="min-w-0">
                <div className="min-[1280px]:sticky min-[1280px]:top-[84px] min-[1280px]:max-h-[calc(100vh-110px)] min-[1280px]:overflow-y-auto">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={selectedGap.skillId}
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: reduce ? 0 : 0.18, ease: EASE_OUT }}
                    >
                      <NodeDetail
                        gap={selectedGap}
                        plan={selectedPlan}
                        priority={selectedPriority}
                        gaps={gaps}
                        onSelect={setSelectedId}
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="route"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0 : 0.24, ease: EASE_OUT }}
            >
              <RoutePlanList report={report} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
