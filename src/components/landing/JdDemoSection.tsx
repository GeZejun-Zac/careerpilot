import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleDashed,
  FileSearch,
  Info,
  Loader2,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react'
import { SAMPLE_JDS } from '../../data/sampleJDs'
import { detectJobTitle, extractSkills } from '../../lib/extractSkills'
import { computeGaps, computeReadiness } from '../../lib/gapAnalyzer'
import { loadSkillProfile, saveAnalysisDraft } from '../../lib/storage'
import { navigate } from '../../lib/router'
import type { JDSkillRequirement } from '../../types'
import { Reveal } from './Reveal'
import { useCountUp } from './useCountUp'

const STEPS = ['读取岗位描述', '匹配技能词库', '区分必备与加分', '汇总技能差距']

const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

export function JdDemoSection() {
  const reduce = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, { once: true, margin: '-10% 0px -10% 0px' })
  const autoRan = useRef(false)
  const runIdRef = useRef(0)
  const aliveRef = useRef(true)

  const [jdText, setJdText] = useState(SAMPLE_JDS[0].content)
  const [activeSample, setActiveSample] = useState<string | null>(SAMPLE_JDS[0].id)
  const [stage, setStage] = useState(0)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const [results, setResults] = useState<JDSkillRequirement[]>([])
  const [profile, setProfile] = useState<Record<string, number>>({})
  const [error, setError] = useState('')

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
    }
  }, [])

  const run = useCallback(
    async (textArg?: string) => {
      const text = (textArg ?? jdText).trim()
      if (text.length < 30) {
        setError('请至少粘贴 30 个字符的岗位描述，或载入下方示例。')
        return
      }
      const runId = ++runIdRef.current
      const outcome = extractSkills({ jdText: text })
      const savedProfile = loadSkillProfile()

      setError('')
      setRunning(true)
      setDone(false)
      setResults([])
      setStage(0)

      const delays = reduce ? [0, 0, 0, 0] : [360, 420, 400, 320]
      for (let index = 0; index < STEPS.length; index += 1) {
        await sleep(delays[index])
        if (!aliveRef.current || runId !== runIdRef.current) return
        setStage(index + 1)
      }

      if (!aliveRef.current || runId !== runIdRef.current) return
      setResults(outcome.requirements)
      setProfile(savedProfile)
      setRunning(false)
      setDone(true)
      if (outcome.requirements.length === 0) {
        setError('规则引擎暂未匹配到词库内的技能，试试更完整的 JD 或载入示例。')
      }
    },
    [jdText, reduce],
  )

  useEffect(() => {
    if (inView && !autoRan.current) {
      autoRan.current = true
      void run()
    }
  }, [inView, run])

  const loadSample = (id: string) => {
    const sample = SAMPLE_JDS.find((item) => item.id === id)
    if (!sample) return
    setActiveSample(id)
    setJdText(sample.content)
    setError('')
    void run(sample.content)
  }

  const gaps = useMemo(() => computeGaps(results, profile), [results, profile])
  const readiness = computeReadiness(gaps)
  const hasProfile = Object.keys(profile).length > 0
  const ratedRequired = results.filter((item) => typeof profile[item.skillId] === 'number').length
  const mustCount = results.filter((item) => item.level === 'must').length
  const preferredCount = results.length - mustCount

  const totalValue = useCountUp(results.length, done)
  const mustValue = useCountUp(mustCount, done)
  const preferredValue = useCountUp(preferredCount, done)
  const readinessValue = useCountUp(readiness, done && hasProfile)

  const visibleResults = results.slice(0, 5)
  const hiddenCount = results.length - visibleResults.length

  const handleFullAnalysis = () => {
    const sample = SAMPLE_JDS.find((item) => item.id === activeSample)
    saveAnalysisDraft({
      jobTitle: sample?.title ?? detectJobTitle(jdText),
      company: sample?.company ?? '',
      jdText,
    })
    navigate('/analyze')
  }

  return (
    <section
      id="jd-demo"
      ref={sectionRef}
      className="relative overflow-hidden bg-landing-navy py-20 text-landing-navy-ink sm:py-24"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'linear-gradient(#2A3752 1px, transparent 1px), linear-gradient(90deg, #2A3752 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
        aria-hidden="true"
      />

      <div className="landing-container relative">
        <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start lg:gap-14">
          <Reveal className="min-w-0">
            <p className="landing-eyebrow text-landing-orange">02 / JD 智能拆解</p>
            <h2 className="mt-4 text-[30px] font-semibold leading-[1.15] tracking-[-0.035em] text-white sm:text-[38px]">
              把一份招聘 JD，
              <br />
              变成可执行的差距清单。
            </h2>
            <p className="mt-5 max-w-[440px] text-[14px] leading-7 text-landing-navy-muted">
              粘贴目标岗位描述，规则引擎会提取技能要求、区分必备与加分，再结合你的技能自评，给出岗位准备度与学习优先级。
            </p>

            <div className="mt-7 border border-landing-navy-line bg-landing-navy-soft/70 p-4">
              <p className="flex items-center gap-2 text-[11px] font-medium text-white">
                <ShieldCheck className="h-4 w-4 text-landing-orange" strokeWidth={1.8} />
                演示模式 · 本地规则引擎
              </p>
              <p className="mt-1.5 text-[10.5px] leading-5 text-landing-navy-muted">
                没有调用真实大模型。所有关键词匹配与计算都在当前浏览器内完成，不会上传你的 JD。
              </p>
            </div>

            <div className="mt-7">
              <p className="landing-eyebrow text-landing-navy-muted">如何使用</p>
              <ol className="mt-3 space-y-3">
                {[
                  '粘贴一份完整的实习 JD',
                  '对照要求完成技能自评',
                  '生成按周拆解的学习路线',
                ].map((label, index) => (
                  <li key={label} className="flex items-center gap-3 text-[12.5px] text-white/80">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-landing-navy-line font-mono text-[9px] text-landing-navy-muted">
                      0{index + 1}
                    </span>
                    {label}
                    {index < 2 && <ArrowRight className="h-3 w-3 text-landing-navy-line" />}
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="min-w-0">
            <div className="overflow-hidden rounded-2xl bg-white text-landing-ink shadow-2xl shadow-black/30">
              <div className="flex items-center justify-between gap-3 border-b border-landing-line px-5 py-3">
                <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-landing-muted">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-landing-accent opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-landing-accent" />
                  </span>
                  JD Analyzer · Local
                </p>
                <span className="rounded-full bg-landing-orange/10 px-2 py-0.5 text-[9px] font-medium text-landing-orange">
                  演示模式
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <label htmlFor="landing-jd" className="text-[11px] font-medium text-landing-ink">
                    岗位描述
                  </label>
                  <span className="font-mono text-[9px] text-landing-muted">
                    {jdText.trim().length} 字
                  </span>
                </div>
                <textarea
                  id="landing-jd"
                  value={jdText}
                  onChange={(event) => {
                    setJdText(event.target.value)
                    setActiveSample(null)
                    setDone(false)
                    setResults([])
                    setStage(0)
                    setError('')
                  }}
                  onKeyDown={(event) => {
                    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                      event.preventDefault()
                      void run()
                    }
                  }}
                  placeholder="把招聘网站上的岗位描述完整粘贴到这里……"
                  className="mt-2 min-h-[118px] w-full resize-y rounded-lg border border-landing-line bg-[#F7F9FC] p-3 text-[11.5px] leading-5 text-landing-ink outline-none transition placeholder:text-landing-muted/60 focus:border-landing-accent focus:ring-2 focus:ring-landing-accent/15"
                />

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="mr-0.5 text-[9px] text-landing-muted">示例</span>
                  {SAMPLE_JDS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => loadSample(sample.id)}
                      className={`rounded-full border px-2.5 py-1 text-[9.5px] transition-colors ${
                        activeSample === sample.id
                          ? 'border-landing-accent/30 bg-landing-accent-soft font-medium text-landing-accent'
                          : 'border-landing-line text-landing-muted hover:border-landing-accent/30 hover:text-landing-ink'
                      }`}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => void run()}
                    disabled={running}
                    className="btn btn-primary h-10 gap-2 px-5 text-[12px] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/30 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-wait disabled:opacity-70"
                  >
                    {running ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ScanSearch className="h-4 w-4" strokeWidth={1.8} />
                    )}
                    {running ? '解析中…' : done ? '重新拆解' : '开始拆解'}
                  </button>
                  <span className="font-mono text-[9px] text-landing-muted">Ctrl / ⌘ + Enter</span>
                </div>

                {error && (
                  <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-[10px] leading-4 text-rose-700">
                    <Info className="mt-0.5 h-3 w-3 shrink-0" strokeWidth={2} />
                    {error}
                  </p>
                )}

                <div className="mt-5 border-t border-landing-line pt-4" aria-live="polite">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {STEPS.map((label, index) => {
                      const complete = stage > index
                      const active = running && stage === index
                      return (
                        <div key={label} className="flex items-center gap-1.5">
                          {complete ? (
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-landing-accent text-white">
                              <Check className="h-2.5 w-2.5" strokeWidth={3} />
                            </span>
                          ) : active ? (
                            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-landing-accent" />
                          ) : (
                            <CircleDashed className="h-4 w-4 shrink-0 text-landing-muted/50" />
                          )}
                          <span
                            className={`text-[9.5px] ${
                              complete || active ? 'text-landing-ink' : 'text-landing-muted/60'
                            }`}
                          >
                            {label}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-landing-line">
                    <motion.div
                      className="h-full bg-landing-accent"
                      initial={false}
                      animate={{ width: `${(stage / STEPS.length) * 100}%` }}
                      transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut' }}
                    />
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    {done && (
                      <motion.div
                        key="results"
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="mt-4 grid grid-cols-3 divide-x divide-landing-line border-y border-landing-line py-3 text-center">
                          <div>
                            <p className="font-mono text-[18px] font-semibold tabular-nums text-landing-ink">
                              {totalValue}
                              <span className="ml-0.5 text-[9px] font-normal text-landing-muted">项</span>
                            </p>
                            <p className="mt-0.5 text-[9px] text-landing-muted">技能要求</p>
                          </div>
                          <div>
                            <p className="font-mono text-[18px] font-semibold tabular-nums text-landing-ink">
                              {mustValue}
                              <span className="ml-0.5 text-[9px] font-normal text-landing-muted">项</span>
                            </p>
                            <p className="mt-0.5 text-[9px] text-landing-muted">必备</p>
                          </div>
                          <div>
                            <p className="font-mono text-[18px] font-semibold tabular-nums text-landing-ink">
                              {preferredValue}
                              <span className="ml-0.5 text-[9px] font-normal text-landing-muted">项</span>
                            </p>
                            <p className="mt-0.5 text-[9px] text-landing-muted">加分</p>
                          </div>
                        </div>

                        <div className="mt-3 rounded-lg border border-landing-line bg-[#F7F9FC] p-3">
                          {hasProfile ? (
                            <div className="flex items-center justify-between gap-4">
                              <div>
                                <p className="text-[10px] text-landing-muted">基于已保存的技能自评</p>
                                <p className="mt-1 flex items-baseline gap-1">
                                  <span className="font-mono text-[26px] font-semibold leading-none tabular-nums text-landing-ink">
                                    {readinessValue}
                                  </span>
                                  <span className="text-[9px] text-landing-muted">/ 100 岗位准备度</span>
                                </p>
                                <p className="mt-1 text-[9px] text-landing-muted">
                                  已自评 {ratedRequired} / {results.length} 项要求
                                </p>
                              </div>
                              <div className="w-24">
                                <div className="h-1.5 overflow-hidden rounded-full bg-landing-line">
                                  <motion.div
                                    className="h-full bg-landing-accent"
                                    initial={false}
                                    animate={{ width: `${readiness}%` }}
                                    transition={{ duration: reduce ? 0 : 0.8, ease: 'easeOut' }}
                                  />
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <p className="text-[11px] font-medium text-landing-ink">尚未完成技能自评</p>
                              <p className="mt-0.5 text-[9.5px] leading-4 text-landing-muted">
                                准备度来自你的真实自评，这里不做估算。进入工作区完成自评后即可查看匹配度。
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="mt-3 max-h-[228px] overflow-y-auto pr-1">
                          {visibleResults.map((requirement) => (
                            <div
                              key={requirement.skillId}
                              className="flex items-start gap-2.5 border-t border-landing-line py-2 first:border-t-0 first:pt-0"
                            >
                              <span
                                className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                                  requirement.level === 'must' ? 'bg-landing-accent' : 'bg-landing-orange'
                                }`}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                  <span className="text-[11.5px] font-medium text-landing-ink">
                                    {requirement.name}
                                  </span>
                                  <span className="text-[8.5px] text-landing-muted">{requirement.category}</span>
                                  <span
                                    className={`rounded-full px-1.5 py-px text-[8px] font-medium ${
                                      requirement.level === 'must'
                                        ? 'bg-landing-accent-soft text-landing-accent'
                                        : 'bg-landing-orange/10 text-landing-orange'
                                    }`}
                                  >
                                    {requirement.level === 'must' ? '必须' : '加分'}
                                  </span>
                                </div>
                                {requirement.evidence[0] && (
                                  <p className="mt-0.5 truncate text-[9.5px] text-landing-muted">
                                    {requirement.evidence[0]}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                          {hiddenCount > 0 && (
                            <p className="border-t border-landing-line pt-2 text-[9px] text-landing-muted">
                              还有 {hiddenCount} 项技能，完整结果请进入工作区查看。
                            </p>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-landing-line pt-3">
                          <p className="flex items-center gap-1 text-[9px] text-landing-muted">
                            <FileSearch className="h-3 w-3" strokeWidth={1.8} />
                            结果来自本地关键词匹配，仅供参考
                          </p>
                          <button
                            type="button"
                            onClick={handleFullAnalysis}
                            className="btn btn-primary h-8 gap-1.5 px-3.5 text-[10.5px] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/30 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                          >
                            {hasProfile ? '进入完整分析' : '去完成技能自评'}
                            <ArrowUpRight className="btn-arrow h-3 w-3" />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {!done && !running && (
                      <motion.p
                        key="idle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-4 text-center text-[10px] text-landing-muted"
                      >
                        粘贴 JD 后点击「开始拆解」，实时查看规则引擎结果。
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
