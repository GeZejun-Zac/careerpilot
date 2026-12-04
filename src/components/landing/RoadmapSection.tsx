import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, ChevronDown, Map, Route } from 'lucide-react'
import type { AnalysisReport } from '../../types'
import { formatDate } from '../../lib/format'
import { hrefFor } from '../../lib/router'
import { AnimatedNumber } from '../ui/AnimatedNumber'
import { Reveal } from './Reveal'

const STEPS = [
  {
    id: '01',
    title: '选定方向',
    summary: '用一份真实 JD 校准目标',
    detail:
      '不要从「我想学什么」开始，而从「这个岗位要什么」开始。把目标实习的 JD 原文带进来，作为整条路线的校准基准。',
  },
  {
    id: '02',
    title: '拆解要求',
    summary: '提取必备项与加分项',
    detail:
      '规则引擎会把 JD 中的技能关键词拆成必备与加分两组，并保留原文依据，方便你回到上下文核对，避免只凭感觉判断。',
  },
  {
    id: '03',
    title: '诚实自评',
    summary: '标出当前真实水平',
    detail:
      '每项技能按 0–4 级自评：未接触、了解概念、基础使用、熟练应用、精通。宁低勿高，差距清单才有意义。',
  },
  {
    id: '04',
    title: '生成路线',
    summary: '按优先级排出周计划',
    detail:
      '系统按差距与 JD 权重排序，给出每项技能的学习重点、实战项目和每周投入，形成一条可以执行的时间线。',
  },
  {
    id: '05',
    title: '作品与面试',
    summary: '把学习变成简历素材',
    detail:
      '每个阶段都要求一个可展示的项目。走完路线后，你会带着作品、复盘和对 JD 的理解走进面试，而不是临场编故事。',
  },
]

export function RoadmapSection({ report }: { report?: AnalysisReport }) {
  const reduce = useReducedMotion()
  const listRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 0.8', 'end 0.55'],
  })
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1])
  const [openId, setOpenId] = useState<string | null>(STEPS[0].id)

  return (
    <section id="roadmap" className="landing-surface py-20 sm:py-24">
      <div className="landing-container">
        <Reveal>
          <div className="grid gap-6 border-b border-landing-line pb-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="landing-eyebrow text-landing-accent">03 / 成长路线</p>
              <h2 className="landing-title mt-4">
                从今天到第一份 offer，
                <br className="hidden sm:block" />
                每一步都算数。
              </h2>
            </div>
            <p className="landing-body">
              路线不是一张好看的图，而是每周该做什么。下面是 CareerPilot 生成路线的五个步骤，以及你本地真实的最近一次分析。
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <div className="flex items-center justify-between">
                <p className="landing-eyebrow text-landing-muted">你的最近分析</p>
                <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-landing-muted">
                  <span className="h-1 w-1 rounded-full bg-landing-accent" />
                  Local storage
                </span>
              </div>

              {report ? (
                <div className="card-hover mt-4 border border-landing-line bg-white/80 p-5">
                  <p className="text-[16px] font-semibold tracking-[-0.01em] text-landing-ink">
                    {report.jobTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] text-landing-muted">
                    {report.company || '未填写公司'}
                  </p>
                  <div className="mt-4 flex items-end justify-between gap-4 border-y border-landing-line py-3">
                    <div>
                      <p className="font-mono text-[30px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-landing-ink">
                        <AnimatedNumber value={report.readiness} />
                        <span className="ml-1 text-[9px] font-normal text-landing-muted">/ 100</span>
                      </p>
                      <p className="mt-1 text-[9px] text-landing-muted">岗位准备度</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-landing-ink">
                        {report.totalWeeks} 周 · {report.totalHours} 小时
                      </p>
                      <p className="mt-0.5 text-[9px] text-landing-muted">{report.plan.length} 个学习任务</p>
                      <p className="mt-0.5 font-mono text-[9px] text-landing-muted">
                        {formatDate(report.createdAt)}
                      </p>
                    </div>
                  </div>
                  <a
                    href={hrefFor(`/report/${report.id}`)}
                    className="mt-4 inline-flex items-center gap-1 text-[11px] font-medium text-landing-accent hover:text-landing-accent-deep"
                  >
                    打开这份报告
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              ) : (
                <div className="card-hover mt-4 border border-dashed border-landing-line bg-white/80 p-5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-landing-muted">
                    <Route className="h-4 w-4" strokeWidth={1.7} />
                  </span>
                  <p className="mt-3 text-[13px] font-medium text-landing-ink">还没有属于你的路线</p>
                  <p className="mt-1 text-[11px] leading-5 text-landing-muted">
                    完成第一份 JD 分析后，这里会展示真实的岗位准备度与学习计划，而不是示例数据。
                  </p>
                  <a
                    href={hrefFor('/analyze')}
                    className="btn btn-primary mt-4 h-12 gap-1.5 px-5 text-[12px] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/30 focus-visible:ring-offset-2 focus-visible:ring-offset-landing-warm"
                  >
                    开始第一份分析
                    <ArrowUpRight className="btn-arrow h-3 w-3" />
                  </a>
                </div>
              )}

              <p className="mt-3 flex items-start gap-1.5 text-[9.5px] leading-4 text-landing-muted">
                <Map className="mt-0.5 h-3 w-3 shrink-0" strokeWidth={1.8} />
                记录只保存在当前浏览器，可在历史记录中随时删除。
              </p>
            </div>
          </Reveal>

          <div ref={listRef} className="relative">
            <div
              className="absolute bottom-6 left-5 top-6 w-px bg-landing-line"
              aria-hidden="true"
            />
            <motion.div
              style={reduce ? undefined : { scaleY: lineScale }}
              className="absolute bottom-6 left-5 top-6 w-px origin-top bg-landing-accent"
              aria-hidden="true"
            />

            <ol>
              {STEPS.map((step) => {
                const expanded = openId === step.id
                return (
                  <li key={step.id} className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenId(expanded ? null : step.id)}
                      aria-expanded={expanded}
                      className="group block w-full pb-6 pl-14 text-left"
                    >
                      <span
                        className={`absolute left-0 top-0 z-10 flex h-10 w-10 items-center justify-center rounded-full border font-mono text-[10px] transition-colors duration-200 ${
                          expanded
                            ? 'border-landing-accent bg-landing-accent text-white'
                            : 'border-landing-line bg-white text-landing-muted group-hover:border-landing-accent/40'
                        }`}
                      >
                        {step.id}
                      </span>
                      <span className="flex items-center justify-between gap-3 border-b border-landing-line pb-2 pt-1">
                        <span>
                          <span className="block text-[15px] font-semibold tracking-[-0.01em] text-landing-ink">
                            {step.title}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-landing-muted">{step.summary}</span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-landing-muted transition-transform duration-200 ${
                            expanded ? 'rotate-180' : ''
                          }`}
                          strokeWidth={1.8}
                        />
                      </span>
                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.span
                            initial={reduce ? false : { height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={reduce ? undefined : { height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            className="block overflow-hidden"
                          >
                            <span className="mt-3 block max-w-[520px] text-[12px] leading-6 text-landing-muted">
                              {step.detail}
                            </span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
