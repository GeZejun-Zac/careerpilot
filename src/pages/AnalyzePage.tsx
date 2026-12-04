import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Loader2,
  RefreshCw,
  Route,
  Search,
  Target,
  Trash2,
} from 'lucide-react'
import type { AnalysisReport, JDSkillRequirement, SkillCategory } from '../types'
import { SAMPLE_JDS, type SampleJD } from '../data/sampleJDs'
import { CATEGORY_ORDER } from '../data/skills'
import { EXPLORE_DIRECTIONS, type ExploreDirection } from '../data/exploreDirections'
import { getAnalysisProvider } from '../lib/providers'
import { detectJobTitle, extractSkills } from '../lib/extractSkills'
import { computeGaps, computeReadiness } from '../lib/gapAnalyzer'
import { generatePlan } from '../lib/planGenerator'
import { downloadReportMarkdown } from '../lib/exportReport'
import { EASE_OUT } from '../lib/motion'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'
import {
  loadSkillProfile,
  saveSkillProfile,
  takeAnalysisDraft,
  upsertReport,
} from '../lib/storage'
import { Button } from '../components/ui/Button'
import { DemoBadge } from '../components/ui/Badges'
import { DemoNotice } from '../components/DemoNotice'
import { ReadinessPanel } from '../components/ReadinessPanel'
import { ReportView } from '../components/ReportView'
import { Stepper, type StepMeta } from '../components/analyze/Stepper'
import { DirectionPicker } from '../components/analyze/DirectionPicker'
import { RequirementBoard } from '../components/analyze/RequirementBoard'
import { AnalyzeSkillTree } from '../components/analyze/AnalyzeSkillTree'
import {
  AssessmentWorkspace,
  type AssessmentGroup,
} from '../components/analyze/AssessmentWorkspace'
import { useToast } from '../components/Toast'

const STEP_META: StepMeta[] = [
  { title: '选择方向', desc: '载入目标 JD' },
  { title: '拆解要求', desc: '确认能力清单' },
  { title: '诚实自评', desc: '标记当前水平' },
  { title: '生成路线', desc: '获得成长地图' },
]

const PAGE_META = [
  {
    eyebrow: 'Career exploration',
    title: '粘贴岗位描述，拆出能力清单。',
    desc: '把完整 JD 放到左侧，本地规则引擎会逐项拆解技能要求；右侧技能树同步展示这个岗位真正在考什么。',
  },
  {
    eyebrow: 'Requirement map',
    title: '先看清这份岗位真正要求什么。',
    desc: '拆解结果来自当前 JD，每一项都保留原文依据。点击右侧分支，可以展开对应的具体技能。',
  },
  {
    eyebrow: 'Honest assessment',
    title: '把要求对照到你的真实能力。',
    desc: '逐项标记当前水平。右侧技能树会随自评实时更新，用文字与颜色区分已掌握、练习中和待学习。',
  },
  {
    eyebrow: 'Growth route',
    title: '这是你的下一段成长路径。',
    desc: '报告已按缺口优先级生成，并自动保存在当前浏览器。点击记忆树节点可以继续查看练习建议。',
  },
]

const INPUT_CLASS = 'field'

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function StepNav({ onBack, children }: { onBack: () => void; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
      <Button
        variant="outline"
        size="sm"
        onClick={onBack}
        icon={<ChevronLeft className="h-3.5 w-3.5" />}
      >
        上一步
      </Button>
      {children}
    </div>
  )
}

export function AnalyzePage() {
  const { showToast } = useToast()
  const provider = useMemo(() => getAnalysisProvider(), [])
  const reduce = useReducedMotion()

  const [step, setStep] = useState(0)
  const [jdText, setJdText] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [company, setCompany] = useState('')
  const [activeDirection, setActiveDirection] = useState<string | null>(null)
  const [requirements, setRequirements] = useState<JDSkillRequirement[] | null>(null)
  const [notes, setNotes] = useState<string | null>(null)
  const [ratings, setRatings] = useState<Record<string, number>>({})
  const [report, setReport] = useState<AnalysisReport | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const draft = takeAnalysisDraft()
    if (!draft) return
    setJdText(draft.jdText)
    setJobTitle(draft.jobTitle)
    setCompany(draft.company)
    showToast('已载入你选择的职业方向，确认 JD 后开始拆解', 'info')
  }, [showToast])

  const liveGaps = useMemo(
    () => (requirements ? computeGaps(requirements, ratings) : []),
    [requirements, ratings],
  )
  const liveReadiness = useMemo(() => computeReadiness(liveGaps), [liveGaps])
  const evidenceById = useMemo(
    () => new Map((requirements ?? []).map((item) => [item.skillId, item.evidence[0]])),
    [requirements],
  )
  const groupedGaps = useMemo<AssessmentGroup[]>(
    () =>
      CATEGORY_ORDER.map((category: SkillCategory) => ({
        category,
        gaps: liveGaps.filter((gap) => gap.category === category),
      })).filter((group) => group.gaps.length > 0),
    [liveGaps],
  )

  const mustCount = (requirements ?? []).filter((item) => item.level === 'must').length
  const preferredCount = (requirements?.length ?? 0) - mustCount
  const currentDirection = EXPLORE_DIRECTIONS.find(
    (direction) => direction.id === activeDirection,
  )
  const previewDirection = currentDirection ?? EXPLORE_DIRECTIONS[0]
  const previewRequirements = useMemo(() => {
    const sample = SAMPLE_JDS.find((item) => item.id === previewDirection.sampleId)
    if (!sample) return []
    return extractSkills({
      jdText: sample.content,
      jobTitle: sample.title,
      company: sample.company,
    }).requirements
  }, [previewDirection])

  const displayJobTitle = jobTitle.trim() || (jdText.trim() ? detectJobTitle(jdText) : '')

  const resetOutcome = () => {
    setRequirements(null)
    setNotes(null)
    setRatings({})
    setReport(null)
  }

  const goToStep = (next: number) => {
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSample = (sample: SampleJD, directionId?: string) => {
    setJdText(sample.content)
    setJobTitle(sample.title)
    setCompany(sample.company)
    setActiveDirection(
      directionId ??
        EXPLORE_DIRECTIONS.find((direction) => direction.sampleId === sample.id)?.id ??
        null,
    )
    resetOutcome()
    setError(null)
    showToast(`已载入「${sample.label}」示例 JD，可继续编辑`, 'info')
  }

  const handleDirection = (direction: ExploreDirection) => {
    setActiveDirection(direction.id)
    setError(null)
    showToast(
      jdText.trim()
        ? `已预览「${direction.label}」方向示例，当前 JD 不会被覆盖`
        : `已选择方向「${direction.label}」，点击「填入示例」可载入示例 JD`,
      'info',
    )
  }

  const handleFillSample = () => {
    const direction = currentDirection ?? EXPLORE_DIRECTIONS[0]
    const sample = SAMPLE_JDS.find((item) => item.id === direction.sampleId)
    if (!sample) return
    handleSample(sample, direction.id)
  }

  const handleJdChange = (value: string) => {
    setJdText(value)
    setActiveDirection(null)
    setError(null)
    if (requirements || report) resetOutcome()
  }

  const handleClearJd = () => {
    setJdText('')
    setActiveDirection(null)
    setError(null)
    resetOutcome()
    showToast('已清空 JD 内容', 'info')
  }

  const handleAnalyze = async () => {
    setError(null)
    if (jdText.trim().length < 30) {
      setError('JD 内容太短：请粘贴至少 30 个字符的完整岗位描述，建议包含「岗位职责」与「任职要求」。')
      return
    }
    setAnalyzing(true)
    try {
      const outcome = await provider.extractSkills({
        jdText: jdText.trim(),
        jobTitle: jobTitle.trim() || undefined,
        company: company.trim() || undefined,
      })
      setRequirements(outcome.requirements)
      setNotes(outcome.notes ?? null)
      if (!jobTitle.trim()) {
        setJobTitle(detectJobTitle(jdText))
      }
      if (report && jdText.trim() !== report.jdText) {
        setReport(null)
      }
      const profile = loadSkillProfile()
      const nextRatings: Record<string, number> = {}
      for (const item of outcome.requirements) {
        nextRatings[item.skillId] = profile[item.skillId] ?? 0
      }
      setRatings(nextRatings)
      if (outcome.requirements.length > 0) {
        showToast(`拆解完成：共识别 ${outcome.requirements.length} 项能力要求`, 'success')
      } else {
        showToast('未识别到词库内的技能，请补充 JD 内容', 'error')
      }
      goToStep(1)
    } catch (err) {
      setError(err instanceof Error ? err.message : '分析失败，请稍后重试')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleGeneratePlan = () => {
    if (!requirements || requirements.length === 0) return
    const gaps = computeGaps(requirements, ratings)
    const readiness = computeReadiness(gaps)
    const { plan, totalWeeks, totalHours } = generatePlan(gaps, requirements)

    const nextReport: AnalysisReport = {
      id: report?.id ?? createId(),
      createdAt: new Date().toISOString(),
      jobTitle: jobTitle.trim() || detectJobTitle(jdText),
      company: company.trim(),
      jdText: jdText.trim(),
      requirements,
      gaps,
      plan,
      readiness,
      totalWeeks,
      totalHours,
      providerId: provider.id,
      providerLabel: provider.label,
      isDemo: provider.isDemo,
    }

    upsertReport(nextReport)
    saveSkillProfile(ratings)
    setReport(nextReport)
    goToStep(3)
    showToast(
      plan.length > 0
        ? '成长路线已生成，并保存到你的探索档案'
        : '你已满足全部要求，报告已保存到探索档案',
      'success',
    )
  }

  const handleExport = () => {
    if (!report) return
    downloadReportMarkdown(report)
    showToast('已导出 Markdown 报告', 'success')
  }

  const handleRestart = () => {
    setStep(0)
    setJdText('')
    setJobTitle('')
    setCompany('')
    setActiveDirection(null)
    resetOutcome()
    setError(null)
    showToast('已清空内容，开始新的职业探索', 'info')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="relative isolate">
      <div
        className="analysis-ambient pointer-events-none absolute inset-x-0 -top-8 h-[440px]"
        aria-hidden="true"
      />

      <header className="relative flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3.5">
        <motion.div
          key={`step-title-${step}`}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="min-w-0"
        >
          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-steel-500">
            <span>{PAGE_META[step].eyebrow}</span>
            <span className="text-line-strong">/</span>
            <span>Step 0{step + 1} of 04</span>
          </div>
          <h1 className="mt-1.5 text-[22px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[25px]">
            {PAGE_META[step].title}
          </h1>
          <p className="mt-1 max-w-2xl text-[11px] leading-5 text-ink-muted">
            {PAGE_META[step].desc}
          </p>
        </motion.div>
        <div className="flex flex-wrap items-center gap-2">
          <DemoBadge />
          <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-line bg-white/85 px-2 py-0.5 text-[9px] text-steel-500">
            <span className="h-1 w-1 rounded-full bg-action" />
            数据仅存本机
          </span>
        </div>
      </header>

      <div className="relative mt-3">
        <Stepper steps={STEP_META} current={step} onSelect={goToStep} />
      </div>

      {step === 0 && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_430px] 2xl:grid-cols-[minmax(0,1fr)_460px]"
        >
          <section className="overflow-hidden rounded-panel border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[8.5px] text-steel-400">01</span>
                <h2 className="text-[12.5px] font-semibold text-ink">岗位输入</h2>
                <span className="hidden h-3 w-px bg-line sm:block" />
                <span className="text-[9px] text-steel-500">粘贴完整 JD，拆解更准确</span>
              </div>
              {currentDirection && (
                <span className="rounded-[3px] border border-ice-200 bg-ice-50/70 px-1.5 py-0.5 text-[8.5px] font-medium text-action">
                  起点 · {currentDirection.label}
                </span>
              )}
            </div>

            <div className="p-3.5 sm:p-4">
              <DirectionPicker
                activeId={activeDirection}
                onSelect={handleDirection}
                onFillSample={handleFillSample}
              />

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-[9.5px] font-medium text-ink-muted">
                    岗位名称
                    <span className="ml-1 font-normal text-steel-400">选填 · 留空自动识别</span>
                  </span>
                  <input
                    value={jobTitle}
                    onChange={(event) => setJobTitle(event.target.value)}
                    placeholder="例如：前端开发实习生"
                    className={`${INPUT_CLASS} h-9 py-0 text-[11.5px]`}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[9.5px] font-medium text-ink-muted">
                    公司名称
                    <span className="ml-1 font-normal text-steel-400">选填</span>
                  </span>
                  <input
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    placeholder="例如：星海科技"
                    className={`${INPUT_CLASS} h-9 py-0 text-[11.5px]`}
                  />
                </label>
              </div>

              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label htmlFor="jd-text" className="text-[9.5px] font-medium text-ink-muted">
                    岗位描述 JD
                    <span className="ml-1 font-normal text-steel-400">至少 30 字</span>
                  </label>
                  <span className="font-mono text-[8.5px] text-steel-500">
                    {jdText.trim().length} 字
                    <span className="mx-1 text-line-strong">·</span>
                    Ctrl / ⌘ + Enter
                  </span>
                </div>
                <textarea
                  id="jd-text"
                  value={jdText}
                  onChange={(event) => handleJdChange(event.target.value)}
                  onKeyDown={(event) => {
                    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                      void handleAnalyze()
                    }
                  }}
                  placeholder={`把招聘网站上的岗位描述完整粘贴到这里，例如：\n\n岗位职责：\n1. 参与产品的前端开发，使用 React 完成业务组件……\n\n任职要求：\n1. 熟练掌握 JavaScript / HTML / CSS……\n2. 熟悉 React 与 TypeScript……`}
                  className={`${INPUT_CLASS} min-h-[200px] resize-y py-2.5 text-[11.5px] leading-6 xl:min-h-[218px]`}
                />
              </div>

              {error && (
                <div className="mt-2.5 flex items-start gap-2.5 rounded-control border border-rose-200 bg-rose-50 p-2.5 text-[10.5px] text-rose-700">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <div>
                    <p className="font-medium">拆解未完成</p>
                    <p className="mt-0.5 leading-5 text-rose-700/80">{error}</p>
                  </div>
                </div>
              )}

              <div className="mt-3 flex flex-col gap-2.5 border-t border-line pt-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[9px] leading-4 text-steel-500">
                  本地规则拆解 · 不上传 JD · 不调用外部大模型
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearJd}
                    disabled={!jdText}
                    icon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    清空
                  </Button>
                  <Button
                    onClick={() => void handleAnalyze()}
                    disabled={analyzing || jdText.trim().length < 30}
                    className="min-w-[164px]"
                    icon={
                      analyzing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Compass className="h-3.5 w-3.5" />
                      )
                    }
                  >
                    {analyzing ? '正在拆解…' : '拆解岗位要求'}
                  </Button>
                </div>
              </div>
            </div>
          </section>

          <AnalyzeSkillTree
            mode="preview"
            directionLabel={previewDirection.label}
            jobTitle={previewDirection.label}
            company=""
            requirements={previewRequirements}
            showStatus={false}
          />
        </motion.div>
      )}

      {step === 1 && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_430px] 2xl:grid-cols-[minmax(0,1fr)_460px]"
        >
          <section className="overflow-hidden rounded-panel border border-line bg-white">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-4 py-3">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-steel-500">
                  <Target className="h-3 w-3" strokeWidth={1.8} />
                  Current JD
                </p>
                <h2 className="mt-1 truncate text-[18px] font-semibold tracking-[-0.02em] text-ink">
                  {jobTitle.trim() || detectJobTitle(jdText) || '目标岗位'}
                </h2>
                <p className="mt-0.5 text-[10px] text-ink-muted">
                  {company.trim() || '未填写公司'} · 共命中 {requirements?.length ?? 0} 项能力要求
                </p>
              </div>
              <dl className="flex overflow-hidden rounded-[4px] border border-line">
                {[
                  { label: '识别要求', value: requirements?.length ?? 0 },
                  { label: '必须项', value: mustCount },
                  { label: '加分项', value: preferredCount },
                ].map((item, index) => (
                  <div
                    key={item.label}
                    className={`px-3 py-1.5 text-center ${index > 0 ? 'border-l border-line' : ''}`}
                  >
                    <dd className="font-mono text-[14px] font-semibold leading-none tabular-nums text-ink">
                      <AnimatedNumber value={item.value} />
                    </dd>
                    <dt className="mt-1 text-[8px] text-steel-500">{item.label}</dt>
                  </div>
                ))}
              </dl>
            </div>

            {notes && (
              <p className="border-b border-line bg-canvas/35 px-4 py-1.5 text-[9px] text-steel-500">
                {notes}
              </p>
            )}

            {requirements && requirements.length > 0 ? (
              <>
                <RequirementBoard requirements={requirements} layout="stacked" />
                <div className="px-4 py-3">
                  <StepNav onBack={() => goToStep(0)}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="hidden text-[9px] text-steel-500 sm:inline">
                        下一步：逐项标记真实水平
                      </span>
                      <Button
                        size="sm"
                        onClick={() => goToStep(2)}
                        icon={<ChevronRight className="btn-arrow h-3.5 w-3.5" />}
                      >
                        进入诚实自评
                      </Button>
                    </div>
                  </StepNav>
                </div>
              </>
            ) : (
              <div className="px-5 py-10 text-center">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-control border border-line bg-canvas text-steel-400">
                  <Search className="h-4 w-4" />
                </div>
                <h3 className="mt-2.5 text-[13px] font-semibold text-ink">暂未识别到技能要求</h3>
                <p className="mx-auto mt-1.5 max-w-md text-[10.5px] leading-5 text-ink-muted">
                  {notes ||
                    '本演示使用固定技能词库进行匹配，请补充「任职要求」等更具体的描述，或载入示例 JD 体验。'}
                </p>
                <div className="mt-4 flex justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToStep(0)}
                    icon={<ChevronLeft className="h-3.5 w-3.5" />}
                  >
                    返回修改 JD
                  </Button>
                </div>
              </div>
            )}
          </section>

          <AnalyzeSkillTree
            mode="result"
            directionLabel={previewDirection.label}
            jobTitle={displayJobTitle || '目标岗位'}
            company={company}
            requirements={requirements ?? []}
            showStatus={false}
          />
        </motion.div>
      )}

      {step === 2 && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_430px] 2xl:grid-cols-[minmax(0,1fr)_460px]"
        >
          <div className="min-w-0 space-y-3">
            <ReadinessPanel gaps={liveGaps} readiness={liveReadiness} />
            <AssessmentWorkspace
              groups={groupedGaps}
              evidenceById={evidenceById}
              onRate={(skillId, value) =>
                setRatings((prev) => ({ ...prev, [skillId]: value }))
              }
              onBack={() => goToStep(1)}
              onGenerate={handleGeneratePlan}
            />
          </div>

          <AnalyzeSkillTree
            mode="result"
            directionLabel={previewDirection.label}
            jobTitle={displayJobTitle || '目标岗位'}
            company={company}
            requirements={requirements ?? []}
            gaps={liveGaps}
            showStatus
          />
        </motion.div>
      )}

      {step === 3 && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="mt-4"
        >
          {report ? (
            <ReportView
              report={report}
              savedNote
              actions={
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExport}
                    icon={<Download className="h-3.5 w-3.5" />}
                  >
                    导出 Markdown
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => goToStep(2)}
                    icon={<Target className="h-3.5 w-3.5" />}
                  >
                    调整自评
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRestart}
                    icon={<RefreshCw className="h-3.5 w-3.5" />}
                  >
                    探索新岗位
                  </Button>
                </>
              }
            />
          ) : (
            <div className="rounded-panel border border-line bg-white p-10 text-center">
              <p className="text-[12px] text-ink-muted">报告尚未生成，请返回上一步重新生成。</p>
              <div className="mt-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => goToStep(2)}
                  icon={<ChevronLeft className="h-3.5 w-3.5" />}
                >
                  返回技能自评
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {step === 0 && <DemoNotice />}

      {step > 0 && (
        <p className="mt-4 flex items-center gap-1.5 font-mono text-[9px] text-steel-500">
          <Route className="h-3 w-3" strokeWidth={1.8} />
          分析结果来自本地规则引擎与你的真实自评 · 不调用外部大模型
        </p>
      )}
    </div>
  )
}
