import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { ChevronDown, Minus, Plus, Target } from 'lucide-react'
import type { JDSkillRequirement, SkillCategory, SkillGap } from '../../types'
import { CATEGORY_ORDER, SKILL_BY_ID } from '../../data/skills'
import { RATING_LABELS } from '../../lib/gapAnalyzer'

type BranchState = 'mastered' | 'learning' | 'todo'

const MIN_SCALE = 0.55
const MAX_SCALE = 1.8
const DEFAULT_VIEW = { x: 0, y: 0, scale: 1 }

interface ViewState {
  x: number
  y: number
  scale: number
}

function clampScale(value: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, value))
}

function useDesktopCanvas() {
  const [desktop, setDesktop] = useState(() =>
    window.matchMedia('(min-width: 1280px)').matches,
  )

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1280px)')
    const onChange = () => setDesktop(query.matches)
    onChange()
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return desktop
}

const STATE_META: Record<
  BranchState,
  { label: string; dot: string; chip: string }
> = {
  mastered: {
    label: '已掌握',
    dot: 'bg-action',
    chip: 'border-action/20 bg-action/[0.06] text-action',
  },
  learning: {
    label: '练习中',
    dot: 'bg-amber-500',
    chip: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  todo: {
    label: '待学习',
    dot: 'bg-steel-300',
    chip: 'border-line bg-canvas/60 text-steel-500',
  },
}

function stateOf(gap?: SkillGap): BranchState | null {
  if (!gap) return null
  if (gap.gap === 0) return 'mastered'
  if (gap.current > 0) return 'learning'
  return 'todo'
}

export function AnalyzeSkillTree({
  mode,
  directionLabel,
  jobTitle,
  company,
  requirements,
  gaps,
  showStatus,
}: {
  /** preview：拆解前的方向示例；result：当前 JD 的真实解析结果 */
  mode: 'preview' | 'result'
  directionLabel: string
  jobTitle: string
  company: string
  requirements: JDSkillRequirement[]
  gaps?: SkillGap[]
  showStatus: boolean
}) {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | null>(null)
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null)
  const desktop = useDesktopCanvas()
  const viewportRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    originX: number
    originY: number
    moved: boolean
  } | null>(null)
  const suppressClickRef = useRef(false)
  const [view, setView] = useState<ViewState>(DEFAULT_VIEW)
  const [dragging, setDragging] = useState(false)

  const resetKey = useMemo(
    () => `${mode}:${requirements.map((item) => item.skillId).join('|')}`,
    [mode, requirements],
  )

  useEffect(() => {
    dragRef.current = null
    suppressClickRef.current = false
    setDragging(false)
    setView(DEFAULT_VIEW)
  }, [desktop, resetKey])

  useEffect(() => {
    const element = viewportRef.current
    if (!element || !desktop) return
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      const rect = element.getBoundingClientRect()
      const pivotX = event.clientX - rect.left
      const pivotY = event.clientY - rect.top
      const factor = Math.exp(-event.deltaY * 0.0015)
      setView((prev) => {
        const nextScale = clampScale(prev.scale * factor)
        if (Math.abs(nextScale - prev.scale) < 0.0005) return prev
        const ratio = nextScale / prev.scale
        return {
          scale: nextScale,
          x: pivotX - (pivotX - prev.x) * ratio,
          y: pivotY - (pivotY - prev.y) * ratio,
        }
      })
    }
    element.addEventListener('wheel', handleWheel, { passive: false })
    return () => element.removeEventListener('wheel', handleWheel)
  }, [desktop])

  const zoomBy = useCallback((factor: number) => {
    const element = viewportRef.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    const pivotX = rect.width / 2
    const pivotY = rect.height / 2
    setView((prev) => {
      const nextScale = clampScale(prev.scale * factor)
      if (Math.abs(nextScale - prev.scale) < 0.0005) return prev
      const ratio = nextScale / prev.scale
      return {
        scale: nextScale,
        x: pivotX - (pivotX - prev.x) * ratio,
        y: pivotY - (pivotY - prev.y) * ratio,
      }
    })
  }, [])

  const resetView = useCallback(() => {
    dragRef.current = null
    suppressClickRef.current = false
    setView(DEFAULT_VIEW)
    setDragging(false)
  }, [])

  useEffect(() => {
    const releaseStaleDrag = () => {
      const drag = dragRef.current
      if (!drag) return
      dragRef.current = null
      setDragging(false)
      if (drag.moved) {
        suppressClickRef.current = true
        window.setTimeout(() => {
          suppressClickRef.current = false
        }, 0)
      }
    }
    window.addEventListener('pointerup', releaseStaleDrag)
    window.addEventListener('pointercancel', releaseStaleDrag)
    window.addEventListener('blur', releaseStaleDrag)
    return () => {
      window.removeEventListener('pointerup', releaseStaleDrag)
      window.removeEventListener('pointercancel', releaseStaleDrag)
      window.removeEventListener('blur', releaseStaleDrag)
    }
  }, [])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!desktop || event.button !== 0 || event.pointerType !== 'mouse') return
    if (dragRef.current) {
      dragRef.current = null
      setDragging(false)
    }
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: view.x,
      originY: view.y,
      moved: false,
    }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (event.buttons === 0) {
      dragRef.current = null
      setDragging(false)
      return
    }
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!drag.moved) {
      if (Math.hypot(dx, dy) <= 4) return
      drag.moved = true
      suppressClickRef.current = true
      setDragging(true)
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    setView((prev) => ({
      ...prev,
      x: drag.originX + dx,
      y: drag.originY + dy,
    }))
  }

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
    setDragging(false)
    if (drag.moved) {
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 0)
    }
  }

  const cancelPendingDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId || drag.moved) return
    dragRef.current = null
  }

  const branches = useMemo(
    () =>
      CATEGORY_ORDER.map((category) => ({
        category,
        items: requirements.filter((item) => item.category === category),
      })).filter((branch) => branch.items.length > 0),
    [requirements],
  )
  const gapById = useMemo(
    () => new Map((gaps ?? []).map((gap) => [gap.skillId, gap])),
    [gaps],
  )

  const activeBranch =
    branches.find((branch) => branch.category === selectedCategory) ?? branches[0]
  const activeSkill = activeBranch?.items.find((item) => item.skillId === selectedSkillId)
  const activeGap = activeSkill ? gapById.get(activeSkill.skillId) : undefined
  const activeState = stateOf(activeGap)

  return (
    <section
      aria-label="岗位技能树"
      className="flex flex-col overflow-hidden rounded-panel border border-line bg-white xl:sticky xl:top-[72px]"
    >
      <header className="flex shrink-0 items-end justify-between gap-3 border-b border-line bg-white px-4 py-2.5">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-steel-500">
            Skill map
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <h2 className="text-[13px] font-semibold text-ink">技能树</h2>
            <span
              className={`inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 text-[8.5px] font-medium ${
                mode === 'preview'
                  ? 'border-line bg-canvas/60 text-steel-600'
                  : 'border-ice-300 bg-ice-50 text-action'
              }`}
            >
              <span
                className={`h-1 w-1 rounded-full ${mode === 'preview' ? 'bg-steel-400' : 'bg-ice-500'}`}
              />
              {mode === 'preview' ? '方向示例' : '来自当前 JD'}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <p className="font-mono text-[8.5px] text-steel-500">{requirements.length} 项</p>
          <div
            role="group"
            aria-label="技能树缩放"
            className="hidden items-center gap-0.5 rounded-[5px] border border-line bg-white p-0.5 xl:flex"
          >
            <button
              type="button"
              onClick={() => zoomBy(0.86)}
              aria-label="缩小技能树"
              className="flex h-6 w-6 items-center justify-center rounded-[4px] text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-300"
            >
              <Minus className="h-3 w-3" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={resetView}
              title="重置视图"
              aria-label={`重置技能树视图，当前 ${Math.round(view.scale * 100)}%`}
              className="h-6 min-w-[32px] rounded-[4px] px-1 font-mono text-[8.5px] tabular-nums text-steel-600 transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-300"
            >
              {Math.round(view.scale * 100)}%
            </button>
            <button
              type="button"
              onClick={() => zoomBy(1.16)}
              aria-label="放大技能树"
              className="flex h-6 w-6 items-center justify-center rounded-[4px] text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-300"
            >
              <Plus className="h-3 w-3" strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      <div
        ref={viewportRef}
        role="group"
        aria-label="技能树画布，可滚轮缩放、拖拽移动"
        className={`growth-canvas-bg relative xl:select-none xl:overflow-hidden ${
          dragging ? 'cursor-grabbing' : 'xl:cursor-grab'
        }`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={cancelPendingDrag}
        onClickCapture={(event) => {
          if (suppressClickRef.current) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
      >
        <div
          className="origin-top-left px-3.5 pb-3.5 pt-3 will-change-transform"
          style={
            desktop
              ? {
                  transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
                }
              : undefined
          }
        >
        <div className="rounded-[7px] border border-action/15 bg-white/95 px-3 py-2.5 shadow-[0_10px_28px_-24px_rgba(23,32,52,0.55)]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-action text-white">
              <Target className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[7.5px] uppercase tracking-[0.14em] text-steel-500">
                目标岗位
              </p>
              <p className="truncate text-[13px] font-semibold tracking-[-0.01em] text-ink">
                {mode === 'preview' ? directionLabel : jobTitle}
              </p>
            </div>
          </div>
          <p className="mt-1.5 text-[9px] leading-4 text-steel-500">
            {mode === 'preview'
              ? '拆解你的 JD 前，先看看这个方向会拆出怎样的技能结构。'
              : `${company || '未填写公司'} · 共 ${requirements.length} 项能力要求`}
          </p>
        </div>

        {branches.length === 0 ? (
          <p className="mt-4 rounded-[6px] border border-dashed border-line-strong bg-white/70 px-3 py-5 text-center text-[10px] text-steel-500">
            暂无可展示的技能节点。
          </p>
        ) : (
          <ol className="mt-3">
            {branches.map((branch, index) => {
              const active = activeBranch?.category === branch.category
              const isLast = index === branches.length - 1
              const achieved = branch.items.filter(
                (item) => gapById.get(item.skillId)?.gap === 0,
              ).length
              return (
                <li
                  key={branch.category}
                  className={`relative ${isLast ? '' : 'pb-1.5'}`}
                >
                  <span
                    className={`tree-rail absolute left-[1px] top-0 w-px ${
                      active ? 'bg-ice-300' : 'bg-line-strong'
                    } ${isLast ? 'h-5' : 'h-full'}`}
                    aria-hidden="true"
                  />
                  <div className="relative pl-6">
                    <svg
                      className="absolute left-0 top-5 h-px w-6 overflow-visible"
                      viewBox="0 0 24 1"
                      preserveAspectRatio="none"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M0 0.5 H24"
                        stroke={active ? '#7FAFD9' : '#CFD4DD'}
                        strokeWidth="1"
                        pathLength={1}
                        className="tree-link"
                      />
                    </svg>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(branch.category)
                        setSelectedSkillId(null)
                      }}
                      aria-expanded={active}
                      aria-controls={`tree-branch-panel-${index}`}
                      className={`flex h-10 w-full items-center gap-2 rounded-[6px] border px-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-300 ${
                        active
                          ? 'border-ice-300/70 bg-ice-50/85'
                          : 'border-transparent bg-white/55 hover:border-line hover:bg-white'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          active ? 'bg-ice-500' : 'bg-steel-300'
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={`min-w-0 flex-1 truncate text-[11px] ${
                          active ? 'font-semibold text-ink' : 'font-medium text-ink-soft'
                        }`}
                      >
                        {branch.category}
                      </span>
                      <span className="shrink-0 font-mono text-[8.5px] text-steel-500">
                        {showStatus && gaps
                          ? `${achieved}/${branch.items.length} 已掌握`
                          : `${branch.items.length} 项`}
                      </span>
                      <ChevronDown
                        className={`h-3 w-3 shrink-0 transition-transform ${
                          active ? 'rotate-180 text-ice-600' : 'text-steel-400'
                        }`}
                        strokeWidth={1.9}
                      />
                    </button>
                  </div>

                  {active && (
                    <div
                      id={`tree-branch-panel-${index}`}
                      className="relative ml-[9px] mt-1.5 space-y-1 pl-5"
                    >
                      <span
                        className="tree-rail absolute bottom-2 left-0 top-0 w-px bg-line-strong/80"
                        aria-hidden="true"
                      />
                      {branch.items.map((item) => {
                        const gap = gapById.get(item.skillId)
                        const state = showStatus ? stateOf(gap) : null
                        const meta = state ? STATE_META[state] : null
                        const selected = selectedSkillId === item.skillId
                        return (
                          <div key={item.skillId} className="relative">
                            <svg
                              className="absolute -left-5 top-1/2 h-px w-5 overflow-visible"
                              viewBox="0 0 20 1"
                              preserveAspectRatio="none"
                              fill="none"
                              aria-hidden="true"
                            >
                              <path
                                d="M0 0.5 H20"
                                stroke={selected ? '#7FAFD9' : '#D6DDE8'}
                                strokeWidth="1"
                                pathLength={1}
                                className="tree-link"
                              />
                            </svg>
                            <button
                              type="button"
                              onClick={() => setSelectedSkillId(item.skillId)}
                              aria-pressed={selected}
                              className={`tree-node-in flex min-h-8 w-full items-center gap-2 rounded-[5px] border px-2 py-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-300 ${
                                selected
                                  ? 'border-ice-300 bg-ice-50/80 shadow-[0_0_0_1px_rgba(127,175,217,0.16)]'
                                  : 'border-transparent bg-white/65 hover:border-line hover:bg-white'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                  meta ? meta.dot : 'bg-steel-300'
                                }`}
                                aria-hidden="true"
                              />
                              <span
                                className={`min-w-0 flex-1 truncate text-[10.5px] ${
                                  selected ? 'font-medium text-ink' : 'text-ink-soft'
                                }`}
                              >
                                {item.name}
                              </span>
                              {meta ? (
                                <span
                                  className={`shrink-0 rounded-[3px] border px-1 py-0.5 text-[8.5px] leading-3 ${meta.chip}`}
                                >
                                  {meta.label}
                                </span>
                              ) : (
                                <span className="shrink-0 font-mono text-[8.5px] text-steel-500">
                                  {item.level === 'must' ? '必须' : '加分'}
                                </span>
                              )}
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        )}
        </div>
      </div>

      <footer className="shrink-0 border-t border-line bg-white/95 px-3.5 py-2.5">
        {activeSkill ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-steel-500">
                Skill detail
              </p>
              {activeState ? (
                <span
                  className={`rounded-[3px] border px-1 py-0.5 text-[8.5px] font-medium leading-3 ${STATE_META[activeState].chip}`}
                >
                  {STATE_META[activeState].label}
                </span>
              ) : (
                <span className="font-mono text-[8.5px] text-steel-500">
                  {activeSkill.level === 'must' ? '必须项' : '加分项'}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[11px] font-semibold text-ink">{activeSkill.name}</p>
            <p className="mt-1 line-clamp-2 text-[9px] leading-4 text-steel-500">
              {showStatus && activeGap
                ? `自评 ${RATING_LABELS[activeGap.current]} · 目标 ${RATING_LABELS[activeGap.target]}${
                    activeGap.gap > 0 ? ` · 还差 ${activeGap.gap} 级` : ' · 已达标'
                  }`
                : activeSkill.evidence[0]
                  ? `JD 原文：${activeSkill.evidence[0]}`
                  : SKILL_BY_ID[activeSkill.skillId]
                    ? `学习重点：${SKILL_BY_ID[activeSkill.skillId].focus}`
                    : '暂无更多说明'}
            </p>
          </>
        ) : (
          <>
            <p className="text-[9.5px] leading-4 text-ink-muted">
              点击分支展开技能，点击技能查看原文与自评。
            </p>
            {showStatus ? (
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                {(['mastered', 'learning', 'todo'] as BranchState[]).map((state) => (
                  <span
                    key={state}
                    className="inline-flex items-center gap-1 text-[8.5px] text-steel-500"
                  >
                    <span className={`h-1 w-1 rounded-full ${STATE_META[state].dot}`} />
                    {STATE_META[state].label}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 font-mono text-[8.5px] text-steel-400">
                自评后会以文字与颜色标出掌握状态
              </p>
            )}
            <p className="mt-1 hidden font-mono text-[8px] text-steel-400 xl:block">
              滚轮缩放 · 按住鼠标拖动
            </p>
          </>
        )}
      </footer>
    </section>
  )
}
