import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, BarChart3, Code2, Compass, Info, Workflow } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { CAREER_DIRECTIONS, type CareerIconKey } from '../../data/careers'
import { SKILL_BY_ID } from '../../data/skills'
import { SAMPLE_JDS } from '../../data/sampleJDs'
import { saveAnalysisDraft } from '../../lib/storage'
import { navigate } from '../../lib/router'
import { Reveal } from './Reveal'

const ICONS: Record<CareerIconKey, LucideIcon> = {
  code: Code2,
  ai: Workflow,
  data: BarChart3,
  product: Compass,
}

const STAGE_DOT: Record<string, string> = {
  基础: 'bg-landing-accent',
  进阶: 'bg-landing-ink',
  加分: 'bg-landing-orange',
}

const chipContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045 } },
}

const chipItem = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

export function CareerExploreSection() {
  const reduce = useReducedMotion()
  const [activeId, setActiveId] = useState(CAREER_DIRECTIONS[0].id)
  const active = CAREER_DIRECTIONS.find((direction) => direction.id === activeId) ?? CAREER_DIRECTIONS[0]
  const sample = SAMPLE_JDS.find((item) => item.id === active.sampleId)

  const startWithDirection = () => {
    if (!sample) {
      navigate('/analyze')
      return
    }
    saveAnalysisDraft({ jobTitle: sample.title, company: sample.company, jdText: sample.content })
    navigate('/analyze')
  }

  return (
    <section id="careers" className="landing-surface py-20 sm:py-24">
      <div className="landing-container">
        <Reveal>
          <div className="grid gap-6 border-b border-landing-line pb-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="landing-eyebrow text-landing-accent">01 / 职业方向</p>
              <h2 className="landing-title mt-4">
                先选一条路，
                <br className="hidden sm:block" />
                再把它走成自己的。
              </h2>
            </div>
            <div>
              <p className="landing-body">
                四个常见起点，覆盖实习招聘中需求最集中的方向。点击任意方向，查看核心技能与一份从零起步的示例路线。
              </p>
              <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-5 text-landing-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-landing-muted" strokeWidth={1.8} />
                示例路线用于理解方向，不代表你的真实进度。真实路线会在完成 JD 分析后生成。
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {CAREER_DIRECTIONS.map((direction, index) => {
            const Icon = ICONS[direction.icon]
            const selected = direction.id === active.id
            return (
              <Reveal key={direction.id} delay={index * 0.06}>
                <motion.button
                  type="button"
                  onClick={() => setActiveId(direction.id)}
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                  aria-pressed={selected}
                  className={`flex h-full w-full flex-col items-start border p-5 text-left transition-colors duration-200 ${
                    selected
                      ? 'border-landing-accent bg-landing-accent text-white shadow-[0_18px_40px_-32px_rgba(14,19,32,0.45)]'
                      : 'border-landing-line bg-white text-landing-ink hover:border-landing-accent/40 hover:shadow-[0_18px_40px_-32px_rgba(14,19,32,0.4)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`font-mono text-[9px] uppercase tracking-[0.16em] ${
                        selected ? 'text-white/60' : 'text-landing-muted'
                      }`}
                    >
                      0{index + 1} / Direction
                    </span>
                    <ArrowUpRight
                      className={`h-4 w-4 transition-opacity ${
                        selected ? 'text-white' : 'text-landing-muted/40'
                      }`}
                      strokeWidth={1.6}
                    />
                  </div>
                  <Icon
                    className={`mt-6 h-6 w-6 ${selected ? 'text-white' : 'text-landing-accent'}`}
                    strokeWidth={1.6}
                  />
                  <span className="mt-4 text-[17px] font-semibold tracking-[-0.01em]">
                    {direction.label}
                  </span>
                  <span
                    className={`mt-1.5 text-[12px] leading-5 ${
                      selected ? 'text-white/75' : 'text-landing-muted'
                    }`}
                  >
                    {direction.tagline}
                  </span>
                  <span
                    className={`mt-auto pt-6 font-mono text-[9px] uppercase tracking-[0.1em] ${
                      selected ? 'text-white/50' : 'text-landing-muted/70'
                    }`}
                  >
                    {direction.skills.length} 项技能 · 示例路线
                  </span>
                </motion.button>
              </Reveal>
            )
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="mt-4 border border-landing-line bg-white"
          >
            <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
              <div className="p-6 sm:p-8">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-landing-ink">
                    {active.label}
                  </h3>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-landing-muted">
                    Skills / Roadmap
                  </span>
                </div>
                <p className="mt-3 max-w-[560px] text-[13px] leading-6 text-landing-muted">
                  {active.description}
                </p>

                <div className="mt-6">
                  <p className="landing-eyebrow text-landing-muted">核心技能</p>
                  <motion.div
                    variants={chipContainer}
                    initial={reduce ? false : 'hidden'}
                    animate="show"
                    className="mt-3 flex flex-wrap gap-2"
                  >
                    {active.skills.map((skill) => {
                      const definition = SKILL_BY_ID[skill.skillId]
                      if (!definition) return null
                      return (
                        <motion.span
                          key={skill.skillId}
                          variants={chipItem}
                          className="inline-flex items-center gap-1.5 rounded-full border border-landing-line bg-white px-3 py-1.5 text-[11.5px] text-landing-ink"
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${STAGE_DOT[skill.stage]}`} />
                          {definition.name}
                          <span className="text-[9px] text-landing-muted">{skill.stage}</span>
                        </motion.span>
                      )
                    })}
                  </motion.div>
                </div>

                <div className="mt-6">
                  <p className="landing-eyebrow text-landing-muted">适合这样的你</p>
                  <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                    {active.fit.map((line) => (
                      <li key={line} className="flex items-center gap-2 text-[12px] text-landing-ink/80">
                        <span className="h-px w-3 bg-landing-accent" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-landing-line bg-[#F6F8FC] p-6 sm:p-8 lg:border-l lg:border-t-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="landing-eyebrow text-landing-accent">示例学习路线</p>
                    <p className="mt-1 text-[10px] text-landing-muted">从零起步 · 不代表你的真实进度</p>
                  </div>
                  <span className="font-mono text-[9px] tracking-[0.1em] text-landing-muted">Roadmap</span>
                </div>

                <ol className="mt-5 space-y-4">
                  {active.stages.map((stage, index) => (
                    <li key={stage.title} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-landing-accent-soft font-mono text-[10px] font-semibold text-landing-accent">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p className="text-[12.5px] font-medium text-landing-ink">{stage.title}</p>
                          <span className="font-mono text-[9px] text-landing-muted">{stage.pace}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-5 text-landing-muted">{stage.focus}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <button
                  type="button"
                  onClick={startWithDirection}
                  className="btn btn-primary mt-6 h-12 w-full gap-2 text-[13px] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/30 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                >
                  用这个方向开始分析
                  <ArrowUpRight className="btn-arrow h-3.5 w-3.5" />
                </button>
                <p className="mt-2 text-center text-[9px] leading-4 text-landing-muted">
                  {sample ? `将载入「${sample.label}」示例 JD，可自行替换` : '进入分析后粘贴你的目标 JD'}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
