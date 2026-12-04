import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Maximize2, Minus, Move, Plus } from 'lucide-react'
import type { AnalysisReport, SkillCategory, SkillGap } from '../../types'
import { CATEGORY_ORDER } from '../../data/skills'
import { EASE_OUT } from '../../lib/motion'
import { Stagger, StaggerItem } from '../motion/Stagger'

export type NodeState = 'mastered' | 'learning' | 'todo'

const MODULE_LABELS: Record<SkillCategory, string> = {
  前端开发: '前端基础与框架',
  后端开发: '服务端与工程',
  数据与算法: '数据与算法',
  人工智能: 'AI 与应用',
  通用能力: '通用与面试',
}

const PRIORITY_RANK: Record<SkillGap['priority'], number> = {
  高: 0,
  中: 1,
  低: 2,
  '—': 3,
}

export function nodeState(gap: SkillGap): NodeState {
  if (gap.gap === 0) return 'mastered'
  if (gap.current > 0) return 'learning'
  return 'todo'
}

export const STATE_DOT: Record<NodeState, string> = {
  mastered: 'bg-action',
  learning: 'bg-amber-500',
  todo: 'bg-steel-300',
}

export interface GrowthTreeProps {
  report: AnalysisReport
  selectedId: string
  priorityIds: Set<string>
  onSelect: (skillId: string) => void
}

const ROOT_W = 188
const ROOT_H = 78
const COL_GAP = 46
const MODULE_W = 168
const MODULE_H = 38
const SKILL_W = 204
const NODE_H = 38
const ROW_GAP = 10
const MODULE_GAP = 26
const HEADER_SPACE = 12
const MODULE_X = ROOT_W + COL_GAP
const MODULE_RIGHT = MODULE_X + MODULE_W
const SKILL_X = MODULE_RIGHT + COL_GAP
const CANVAS_W = SKILL_X + SKILL_W

const MIN_SCALE = 0.5
const MAX_SCALE = 1.8
const FIT_PADDING = 28

interface ModuleGroup {
  category: SkillCategory
  label: string
  skills: SkillGap[]
}

function buildModules(report: AnalysisReport): ModuleGroup[] {
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: MODULE_LABELS[category],
    skills: report.gaps
      .filter((gap) => gap.category === category)
      .sort((a, b) => {
        const rank = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
        if (rank !== 0) return rank
        if (b.gap !== a.gap) return b.gap - a.gap
        return b.weight - a.weight
      }),
  })).filter((module) => module.skills.length > 0)
}

function skillNodeClass(gap: SkillGap, selected: boolean, priority: boolean): string {
  if (selected) {
    return 'tree-node border-action bg-white shadow-[0_10px_24px_-18px_rgba(23,32,52,0.55)] ring-2 ring-action/25'
  }
  const state = nodeState(gap)
  const base =
    state === 'mastered'
      ? 'tree-node border-action/25 bg-action/[0.07] hover:border-action/45'
      : state === 'learning'
        ? 'tree-node border-amber-300/60 bg-amber-50/35 hover:border-action/50'
        : 'tree-node border-line bg-white/85 hover:border-action/35'
  return priority ? `${base} ring-1 ring-action/15` : base
}

export function SkillNodeBody({ gap, priority }: { gap: SkillGap; priority: boolean }) {
  const state = nodeState(gap)
  const ratio = gap.target === 0 ? 0 : Math.min(1, gap.current / gap.target)
  return (
    <>
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATE_DOT[state]}`} aria-hidden="true" />
      <span
        className={`min-w-0 flex-1 truncate text-[11px] ${
          state === 'todo' ? 'font-normal text-ink-muted' : 'font-medium text-ink'
        }`}
      >
        {gap.name}
      </span>
      {priority && (
        <span className="shrink-0 rounded-[2px] bg-action px-1 py-px text-[8px] font-medium leading-3 text-white">
          优先
        </span>
      )}
      {state === 'mastered' && (
        <CheckCircle2 className="h-3 w-3 shrink-0 text-action" strokeWidth={2} aria-hidden="true" />
      )}
      {state === 'learning' && (
        <span className="shrink-0 font-mono text-[8.5px] tabular-nums text-steel-500">
          {gap.current}/{gap.target}
        </span>
      )}
      {state === 'learning' && (
        <span
          className="absolute inset-x-2.5 bottom-[3px] h-[2px] overflow-hidden rounded-full bg-canvas-deep"
          aria-hidden="true"
        >
          <span className="block h-full bg-action" style={{ width: `${ratio * 100}%` }} />
        </span>
      )}
    </>
  )
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

interface TransformState {
  x: number
  y: number
  scale: number
}

function usePanZoom(contentHeight: number) {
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
  const [transform, setTransform] = useState<TransformState>({ x: 0, y: 0, scale: 1 })
  const [dragging, setDragging] = useState(false)

  const fitView = useCallback(() => {
    const element = viewportRef.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const scale = clamp(
      Math.min(
        (rect.width - FIT_PADDING * 2) / CANVAS_W,
        (rect.height - FIT_PADDING * 2) / contentHeight,
        1.05,
      ),
      MIN_SCALE,
      MAX_SCALE,
    )
    setTransform({
      scale,
      x: (rect.width - CANVAS_W * scale) / 2,
      y: (rect.height - contentHeight * scale) / 2,
    })
  }, [contentHeight])

  const zoomBy = useCallback((factor: number) => {
    const element = viewportRef.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    const pivotX = rect.width / 2
    const pivotY = rect.height / 2
    setTransform((prev) => {
      const nextScale = clamp(prev.scale * factor, MIN_SCALE, MAX_SCALE)
      const ratio = nextScale / prev.scale
      return {
        scale: nextScale,
        x: pivotX - (pivotX - prev.x) * ratio,
        y: pivotY - (pivotY - prev.y) * ratio,
      }
    })
  }, [])

  useLayoutEffect(() => {
    fitView()
  }, [fitView])

  useEffect(() => {
    const element = viewportRef.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => fitView())
    observer.observe(element)
    return () => observer.disconnect()
  }, [fitView])

  useEffect(() => {
    const element = viewportRef.current
    if (!element) return
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      const rect = element.getBoundingClientRect()
      const pivotX = event.clientX - rect.left
      const pivotY = event.clientY - rect.top
      const factor = Math.exp(-event.deltaY * 0.0014)
      setTransform((prev) => {
        const nextScale = clamp(prev.scale * factor, MIN_SCALE, MAX_SCALE)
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
  }, [])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    if ((event.target as HTMLElement).closest('[data-canvas-control]')) return
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: transform.x,
      originY: transform.y,
      moved: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true
      suppressClickRef.current = true
    }
    if (!drag.moved) return
    setTransform((prev) => ({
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

  return {
    viewportRef,
    transform,
    dragging,
    fitView,
    zoomBy,
    onPointerDown,
    onPointerMove,
    finishDrag,
    suppressClickRef,
  }
}

export function GrowthTree({ report, selectedId, priorityIds, onSelect }: GrowthTreeProps) {
  const reduce = useReducedMotion()
  const modules = useMemo(() => buildModules(report), [report])

  const layout = useMemo(() => {
    let cursor = 0
    const drafts = modules.map((module) => {
      const blockH =
        MODULE_H +
        HEADER_SPACE +
        module.skills.length * NODE_H +
        Math.max(0, module.skills.length - 1) * ROW_GAP
      const skillTops = module.skills.map(
        (_, index) => cursor + MODULE_H + HEADER_SPACE + index * (NODE_H + ROW_GAP),
      )
      const draft = { moduleTop: cursor, blockH, skillTops }
      cursor += blockH + MODULE_GAP
      return draft
    })
    const rawTotal = Math.max(0, cursor - MODULE_GAP)
    const height = Math.max(300, rawTotal)
    const offset = (height - rawTotal) / 2
    return {
      height,
      modules: drafts.map((draft) => ({
        moduleTop: draft.moduleTop + offset,
        skillTops: draft.skillTops.map((top) => top + offset),
      })),
    }
  }, [modules])

  const {
    viewportRef,
    transform,
    dragging,
    fitView,
    zoomBy,
    onPointerDown,
    onPointerMove,
    finishDrag,
    suppressClickRef,
  } = usePanZoom(layout.height)
  const inView = useInView(viewportRef, { once: true, margin: '-80px' })
  const shown = reduce || inView

  const rootTop = layout.height / 2 - ROOT_H / 2
  const rootCenterY = layout.height / 2
  const activeModuleIndex = modules.findIndex((module) =>
    module.skills.some((gap) => gap.skillId === selectedId),
  )

  return (
    <>
      <div
        ref={viewportRef}
        className={`growth-canvas-bg relative hidden h-[min(68vh,640px)] min-h-[500px] touch-none select-none overflow-hidden rounded-panel border border-line lg:block ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        role="group"
        aria-label="可拖拽缩放的职业成长思维导图"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClickCapture={(event) => {
          if (suppressClickRef.current) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-white/45 to-transparent" aria-hidden="true" />

        <div className="absolute right-3 top-3 z-20 flex items-center gap-0.5 rounded-[7px] border border-line bg-white/92 p-0.5 shadow-[0_8px_20px_-16px_rgba(23,32,52,0.5)] backdrop-blur-sm" data-canvas-control>
          <button
            type="button"
            onClick={() => zoomBy(0.86)}
            aria-label="缩小记忆树"
            className="flex h-7 w-7 items-center justify-center rounded-[5px] text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/25"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={1.9} />
          </button>
          <span className="w-10 text-center font-mono text-[8.5px] tabular-nums text-steel-500">
            {Math.round(transform.scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => zoomBy(1.16)}
            aria-label="放大记忆树"
            className="flex h-7 w-7 items-center justify-center rounded-[5px] text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/25"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.9} />
          </button>
          <span className="mx-0.5 h-4 w-px bg-line" aria-hidden="true" />
          <button
            type="button"
            onClick={fitView}
            aria-label="适应画布"
            className="flex h-7 items-center gap-1 rounded-[5px] px-1.5 font-mono text-[8.5px] text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/25"
          >
            <Maximize2 className="h-3 w-3" strokeWidth={1.9} />
            适应
          </button>
        </div>

        <div
          className="absolute left-0 top-0 origin-top-left will-change-transform"
          style={{
            width: CANVAS_W,
            height: layout.height,
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          }}
        >
          <svg
            width={CANVAS_W}
            height={layout.height}
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            {modules.map((module, moduleIndex) => {
              const moduleTop = layout.modules[moduleIndex].moduleTop
              const moduleCenterY = moduleTop + MODULE_H / 2
              const moduleActive = moduleIndex === activeModuleIndex
              const rootPath = `M ${ROOT_W} ${rootCenterY} C ${ROOT_W + 24} ${rootCenterY}, ${
                MODULE_X - 24
              } ${moduleCenterY}, ${MODULE_X} ${moduleCenterY}`
              return (
                <g key={module.category}>
                  <path
                    d={rootPath}
                    fill="none"
                    stroke={moduleActive ? '#263B59' : '#D5DCE6'}
                    strokeWidth={moduleActive ? 1.5 : 1.2}
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={shown ? 0 : 1}
                    style={{
                      transition: reduce
                        ? 'none'
                        : `stroke-dashoffset 0.5s ease-out ${
                            0.08 + moduleIndex * 0.08
                          }s, stroke 0.2s ease-out`,
                    }}
                  />
                  <circle
                    cx={MODULE_X}
                    cy={moduleCenterY}
                    r={moduleActive ? 2.6 : 1.8}
                    fill={moduleActive ? '#263B59' : '#C9D2DF'}
                    style={{ transition: reduce ? 'none' : 'all 0.2s ease-out' }}
                  />
                  {module.skills.map((gap, skillIndex) => {
                    const skillCenterY =
                      layout.modules[moduleIndex].skillTops[skillIndex] + NODE_H / 2
                    const active = gap.skillId === selectedId
                    const path = `M ${MODULE_RIGHT} ${moduleCenterY} C ${
                      MODULE_RIGHT + 24
                    } ${moduleCenterY}, ${SKILL_X - 24} ${skillCenterY}, ${SKILL_X} ${skillCenterY}`
                    return (
                      <path
                        key={gap.skillId}
                        d={path}
                        fill="none"
                        stroke={active ? '#263B59' : moduleActive ? '#B9C4D3' : '#D5DCE6'}
                        strokeWidth={active ? 1.5 : 1.2}
                        pathLength={1}
                        strokeDasharray={1}
                        strokeDashoffset={shown ? 0 : 1}
                        style={{
                          transition: reduce
                            ? 'none'
                            : `stroke-dashoffset 0.45s ease-out ${
                                0.2 + moduleIndex * 0.08 + skillIndex * 0.05
                              }s, stroke 0.2s ease-out`,
                        }}
                      />
                    )
                  })}
                </g>
              )
            })}
          </svg>

          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={shown ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="absolute left-0 flex flex-col justify-center rounded-panel border border-action/35 bg-action px-4 text-white shadow-[0_18px_40px_-24px_rgba(15,25,45,0.6)]"
            style={{ top: rootTop, width: ROOT_W, height: ROOT_H }}
          >
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-white/55">
              Target role
            </p>
            <p className="mt-1 truncate text-[12.5px] font-semibold leading-4">{report.jobTitle}</p>
            <p className="mt-1 truncate text-[9px] text-white/60">
              {report.company || '目标公司'} · {report.gaps.length} 项能力
            </p>
          </motion.div>

          {modules.map((module, moduleIndex) => {
            const moduleTop = layout.modules[moduleIndex].moduleTop
            const mastered = module.skills.filter((gap) => gap.gap === 0).length
            const firstSkill = module.skills[0]
            const moduleActive = moduleIndex === activeModuleIndex
            return (
              <motion.button
                key={module.category}
                type="button"
                onClick={() => onSelect(firstSkill.skillId)}
                initial={reduce ? false : { opacity: 0 }}
                animate={shown ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.35, delay: 0.06 + moduleIndex * 0.08, ease: EASE_OUT }}
                className={`tree-node absolute flex items-center gap-2 rounded-[7px] border px-2.5 text-left ${
                  moduleActive
                    ? 'border-action/40 bg-action/[0.055]'
                    : 'border-line bg-white hover:border-action/40'
                }`}
                style={{ left: MODULE_X, top: moduleTop, width: MODULE_W, height: MODULE_H }}
                title={module.category}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    moduleActive ? 'bg-action' : 'bg-action/60'
                  }`}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-ink">
                  {module.label}
                </span>
                <span className="shrink-0 font-mono text-[8.5px] tabular-nums text-steel-500">
                  {mastered}/{module.skills.length}
                </span>
              </motion.button>
            )
          })}

          {modules.map((module, moduleIndex) =>
            module.skills.map((gap, skillIndex) => {
              const selected = gap.skillId === selectedId
              return (
                <motion.button
                  key={gap.skillId}
                  type="button"
                  onClick={() => onSelect(gap.skillId)}
                  aria-pressed={selected}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={shown ? { opacity: 1 } : { opacity: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: 0.18 + moduleIndex * 0.08 + skillIndex * 0.05,
                    ease: EASE_OUT,
                  }}
                  className={`absolute flex items-center gap-2 rounded-[6px] border px-2.5 text-left ${skillNodeClass(
                    gap,
                    selected,
                    priorityIds.has(gap.skillId),
                  )}`}
                  style={{
                    left: SKILL_X,
                    top: layout.modules[moduleIndex].skillTops[skillIndex],
                    width: SKILL_W,
                    height: NODE_H,
                  }}
                >
                  <SkillNodeBody gap={gap} priority={priorityIds.has(gap.skillId)} />
                </motion.button>
              )
            }),
          )}
        </div>

        <div className="pointer-events-none absolute bottom-2.5 left-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-white/80 px-2.5 py-1 font-mono text-[8.5px] text-steel-500 backdrop-blur-sm">
          <Move className="h-2.5 w-2.5" strokeWidth={1.9} />
          拖动画布 · 滚轮缩放
        </div>
      </div>

      <div className="lg:hidden">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="rounded-panel border border-action/30 bg-action px-4 py-3 text-white"
        >
          <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-white/55">
            Target role
          </p>
          <p className="mt-1 text-[13px] font-semibold">{report.jobTitle}</p>
          <p className="mt-0.5 text-[9px] text-white/60">
            {report.company || '目标公司'} · {report.gaps.length} 项技能
          </p>
        </motion.div>

        <Stagger className="mt-3 space-y-4 border-l border-line/90 pl-3.5">
          {modules.map((module) => {
            const mastered = module.skills.filter((gap) => gap.gap === 0).length
            return (
              <StaggerItem key={module.category}>
                <button
                  type="button"
                  onClick={() => onSelect(module.skills[0].skillId)}
                  className="tree-node flex w-full items-center gap-2 rounded-[7px] border border-line bg-white px-2.5 py-2 text-left hover:border-action/40"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-action/70" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-ink">
                    {module.label}
                  </span>
                  <span className="shrink-0 font-mono text-[8.5px] text-steel-500">
                    {mastered}/{module.skills.length}
                  </span>
                </button>
                <ul className="mt-1.5 space-y-1.5 border-l border-line/80 pl-3">
                  {module.skills.map((gap) => {
                    const selected = gap.skillId === selectedId
                    return (
                      <li key={gap.skillId}>
                        <button
                          type="button"
                          onClick={() => onSelect(gap.skillId)}
                          aria-pressed={selected}
                          className={`relative flex w-full items-center gap-2 rounded-[6px] border px-2.5 py-2 text-left ${skillNodeClass(
                            gap,
                            selected,
                            priorityIds.has(gap.skillId),
                          )}`}
                        >
                          <SkillNodeBody gap={gap} priority={priorityIds.has(gap.skillId)} />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </>
  )
}
