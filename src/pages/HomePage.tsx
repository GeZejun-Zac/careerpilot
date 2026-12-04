import { useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  FilePlus2,
  History,
} from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badges'
import { useToast } from '../components/Toast'
import { hrefFor, navigate } from '../lib/router'
import {
  loadReports,
  loadSkillProfile,
  saveAnalysisDraft,
} from '../lib/storage'
import { formatDateTime } from '../lib/format'
import { RATING_LABELS } from '../lib/gapAnalyzer'
import { SKILLS } from '../data/skills'
import { SAMPLE_JDS } from '../data/sampleJDs'

const SKILL_BY_ID = new Map(SKILLS.map((skill) => [skill.id, skill]))

function SkillProfilePanel() {
  const rated = useMemo(() => {
    const profile = loadSkillProfile()
    return Object.entries(profile).flatMap(([id, level]) => {
      const skill = SKILL_BY_ID.get(id)
      return skill ? [{ skill, level }] : []
    })
  }, [])

  const average = rated.length
    ? (rated.reduce((sum, item) => sum + item.level, 0) / rated.length).toFixed(1)
    : '0.0'
  const top = [...rated].sort((a, b) => b.level - a.level).slice(0, 4)

  return (
    <section className="overflow-hidden rounded-panel border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-3.5 w-3.5 text-steel-400" strokeWidth={1.8} />
          <h2 className="text-[12px] font-semibold text-ink">技能档案</h2>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-steel-400">
          Profile
        </span>
      </div>

      {rated.length > 0 ? (
        <div className="p-4">
          <div className="flex items-end justify-between gap-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[32px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-ink">
                {average}
              </span>
              <span className="font-mono text-[10px] text-steel-400">/ 4.0</span>
            </div>
            <span className="text-[10px] text-ink-muted">已自评 {rated.length} 项技能</span>
          </div>

          <div className="mt-4 divide-y divide-line border-y border-line">
            {top.map(({ skill, level }) => (
              <div key={skill.id} className="flex items-center gap-3 py-2.5">
                <span className="w-20 shrink-0 truncate text-[11px] text-ink-soft">
                  {skill.name}
                </span>
                <span className="flex flex-1 gap-[2px]">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <span
                      key={index}
                      className={`h-1 flex-1 rounded-[1px] ${
                        index < level ? 'bg-brand-500' : 'bg-canvas-deep'
                      }`}
                    />
                  ))}
                </span>
                <span className="w-12 shrink-0 text-right font-mono text-[9px] text-steel-500">
                  {RATING_LABELS[level]}
                </span>
              </div>
            ))}
          </div>

          <a
            href={hrefFor('/analyze')}
            className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium text-brand-600 transition hover:text-brand-700"
          >
            更新技能自评
            <ArrowRight className="h-3 w-3" />
          </a>
        </div>
      ) : (
        <div className="px-4 py-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-control border border-line bg-canvas text-steel-400">
            <BarChart3 className="h-4 w-4" strokeWidth={1.6} />
          </div>
          <p className="mt-3 text-[12px] font-medium text-ink">尚无技能档案</p>
          <p className="mt-1 text-[11px] leading-5 text-ink-muted">
            完成一次技能自评后，这里会显示你的能力分布，并在下次分析时自动带入。
          </p>
          <a
            href={hrefFor('/analyze')}
            className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium text-brand-600 transition hover:text-brand-700"
          >
            去完成第一份分析
            <ArrowRight className="h-3 w-3" />
          </a>
        </div>
      )}
    </section>
  )
}

function WorkspaceStatus({ reportCount, ratedCount }: { reportCount: number; ratedCount: number }) {
  return (
    <section className="rounded-panel border border-line bg-white">
      <div className="border-b border-line px-4 py-2.5">
        <h2 className="text-[12px] font-semibold text-ink">工作区状态</h2>
      </div>
      <dl className="divide-y divide-line text-[10px]">
        <div className="flex items-center justify-between px-4 py-2.5">
          <dt className="text-ink-muted">历史报告</dt>
          <dd className="font-mono text-ink">{reportCount} 份</dd>
        </div>
        <div className="flex items-center justify-between px-4 py-2.5">
          <dt className="text-ink-muted">已自评技能</dt>
          <dd className="font-mono text-ink">{ratedCount} 项</dd>
        </div>
        <div className="flex items-center justify-between px-4 py-2.5">
          <dt className="text-ink-muted">数据存储</dt>
          <dd className="text-ink">浏览器 LocalStorage</dd>
        </div>
        <div className="flex items-center justify-between px-4 py-2.5">
          <dt className="text-ink-muted">分析引擎</dt>
          <dd className="flex items-center gap-1.5 text-ink">
            <span className="h-1 w-1 rounded-full bg-brand-500" />
            本地规则引擎
          </dd>
        </div>
      </dl>
      <p className="border-t border-line px-4 py-2.5 text-[9px] leading-4 text-steel-500">
        未调用真实大模型 API，所有数据仅保存在当前浏览器。
      </p>
    </section>
  )
}

function RecentReports({ reports }: { reports: ReturnType<typeof loadReports> }) {
  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-ink">最近分析</h2>
          <p className="mt-0.5 text-[10px] text-ink-muted">
            每次生成学习计划后自动保存，数据不会离开当前浏览器。
          </p>
        </div>
        {reports.length > 0 && (
          <a
            href={hrefFor('/history')}
            className="inline-flex items-center gap-1 text-[10px] font-medium text-ink-muted transition hover:text-brand-600"
          >
            全部记录
            <ArrowUpRight className="h-3 w-3" />
          </a>
        )}
      </div>

      {reports.length === 0 ? (
        <div className="flex flex-col gap-4 rounded-panel border border-line bg-white px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-line bg-canvas text-steel-400">
              <History className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <div>
              <p className="text-[12px] font-medium text-ink">还没有分析记录</p>
              <p className="mt-1 text-[11px] leading-5 text-ink-muted">
                从上方粘贴一份岗位 JD，完成自评后即可生成第一份学习路线。
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/analyze')}
            icon={<ArrowRight className="h-3.5 w-3.5" />}
          >
            开始第一份分析
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-panel border border-line bg-white">
          <div className="table-head hidden grid-cols-[minmax(0,2fr)_120px_120px_150px_20px] gap-4 border-b border-line px-4 py-2 md:grid">
            <span>岗位</span>
            <span>匹配度</span>
            <span>学习计划</span>
            <span>保存时间</span>
            <span />
          </div>
          {reports.slice(0, 5).map((report) => (
            <a
              key={report.id}
              href={hrefFor(`/report/${report.id}`)}
              className="group block border-t border-line px-4 py-3.5 transition-colors first:border-t-0 hover:bg-canvas/60 md:grid md:grid-cols-[minmax(0,2fr)_120px_120px_150px_20px] md:items-center md:gap-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[12px] font-medium text-ink transition-colors group-hover:text-brand-600">
                    {report.jobTitle}
                  </span>
                  <Badge tone="neutral">{report.gaps.length} 项技能</Badge>
                </div>
                <p className="mt-0.5 text-[10px] text-ink-muted">
                  {report.company || '未填写公司'}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-steel-500 md:hidden">
                  <span>{report.totalWeeks} 周 · {report.totalHours} 小时</span>
                  <span>{formatDateTime(report.createdAt)}</span>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-2 md:mt-0">
                <span className="font-mono text-[13px] font-semibold tabular-nums text-ink">
                  {report.readiness}
                  <span className="text-[9px] font-normal text-steel-400">%</span>
                </span>
                <span className="h-[3px] w-12 overflow-hidden rounded-[1px] bg-canvas-deep">
                  <span
                    className="block h-full bg-brand-500"
                    style={{ width: `${report.readiness}%` }}
                  />
                </span>
              </div>

              <div className="hidden md:block">
                <p className="text-[11px] text-ink-soft">{report.totalWeeks} 周</p>
                <p className="font-mono text-[9px] text-steel-500">{report.totalHours} 小时</p>
              </div>

              <p className="hidden text-[10px] text-steel-500 md:block">
                {formatDateTime(report.createdAt)}
              </p>

              <ArrowUpRight className="hidden h-3.5 w-3.5 text-steel-300 transition-colors group-hover:text-brand-500 md:block" />
            </a>
          ))}
        </div>
      )}
    </section>
  )
}

export function HomePage() {
  const { showToast } = useToast()
  const reports = useMemo(() => loadReports(), [])
  const profileCount = useMemo(() => Object.keys(loadSkillProfile()).length, [])
  const now = useMemo(() => new Date(), [])

  const [jobTitle, setJobTitle] = useState('')
  const [company, setCompany] = useState('')
  const [jdText, setJdText] = useState('')
  const [activeSample, setActiveSample] = useState<string | null>(null)

  const hour = now.getHours()
  const greeting = hour < 6 ? '夜深了' : hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好'
  const dateLabel = now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })
  const canStart = jdText.trim().length >= 30

  const handleSample = (id: string) => {
    const sample = SAMPLE_JDS.find((item) => item.id === id)
    if (!sample) return
    setJdText(sample.content)
    setJobTitle(sample.title)
    setCompany(sample.company)
    setActiveSample(sample.id)
    showToast(`已载入「${sample.label}」示例 JD`, 'info')
  }

  const handleStart = () => {
    if (!canStart) return
    saveAnalysisDraft({ jobTitle, company, jdText })
    navigate('/analyze')
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-steel-500">
            Overview
          </p>
          <h1 className="mt-2 text-[24px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[26px]">
            职业成长工作台
          </h1>
          <p className="mt-1.5 text-[12px] text-ink-muted">
            {greeting}。从一份目标岗位 JD 出发，完成技能自评，生成下一步学习路线。
          </p>
        </div>
        <p className="font-mono text-[10px] text-steel-500">{dateLabel}</p>
      </header>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.75fr)]">
        <section className="flex flex-col overflow-hidden rounded-panel border border-line bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5 sm:px-5">
            <div className="flex items-center gap-2">
              <FilePlus2 className="h-3.5 w-3.5 text-brand-500" strokeWidth={1.8} />
              <h2 className="text-[12px] font-semibold text-ink">新建岗位分析</h2>
              <span className="hidden rounded-[3px] border border-line bg-canvas px-1.5 py-0.5 font-mono text-[9px] text-steel-500 sm:inline">
                本地规则解析
              </span>
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-steel-400">
              JD → 自评 → 路线
            </span>
          </div>

          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <p className="text-[11px] leading-5 text-ink-muted">
              粘贴招聘网站上的完整岗位描述（建议包含「岗位职责」与「任职要求」），系统会提取技能要求并进入自评。
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-medium text-ink-muted">
                  岗位名称（可选）
                </span>
                <input
                  value={jobTitle}
                  onChange={(event) => {
                    setJobTitle(event.target.value)
                    setActiveSample(null)
                  }}
                  placeholder="例如：前端开发实习生"
                  className="field"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-medium text-ink-muted">
                  公司名称（可选）
                </span>
                <input
                  value={company}
                  onChange={(event) => {
                    setCompany(event.target.value)
                    setActiveSample(null)
                  }}
                  placeholder="例如：星海科技"
                  className="field"
                />
              </label>
            </div>

            <div className="mt-3 flex flex-1 flex-col">
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label htmlFor="home-jd" className="text-[10px] font-medium text-ink-muted">
                  岗位描述 JD
                </label>
                <span className="font-mono text-[9px] text-steel-500">
                  {jdText.trim().length} 字
                </span>
              </div>
              <textarea
                id="home-jd"
                value={jdText}
                onChange={(event) => {
                  setJdText(event.target.value)
                  setActiveSample(null)
                }}
                placeholder={'把招聘网站上的岗位描述完整粘贴到这里，例如：\n\n岗位职责：\n1. 参与数据看板产品的 Web 前端开发……\n\n任职要求：\n1. 熟练掌握 JavaScript / HTML / CSS……'}
                className="field min-h-[150px] flex-1 resize-y py-2.5 text-[12px] leading-6"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="mr-0.5 text-[10px] text-steel-500">载入示例</span>
              {SAMPLE_JDS.map((sample) => {
                const active = activeSample === sample.id
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSample(sample.id)}
                    className={`rounded-[3px] border px-2 py-1 text-[10px] transition-colors ${
                      active
                        ? 'border-brand-300 bg-brand-50 font-medium text-brand-700'
                        : 'border-line bg-white text-ink-muted hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {sample.label}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
              <span className="text-[9px] text-steel-500">
                {canStart ? '内容长度符合分析要求' : '至少输入 30 个字符后可开始分析'}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!jdText}
                  onClick={() => {
                    setJdText('')
                    setActiveSample(null)
                  }}
                >
                  清空
                </Button>
                <Button
                  size="sm"
                  onClick={handleStart}
                  disabled={!canStart}
                  icon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  开始分析
                </Button>
              </div>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-4 md:grid-cols-2 xl:block xl:space-y-4">
          <SkillProfilePanel />
          <WorkspaceStatus reportCount={reports.length} ratedCount={profileCount} />
        </div>
      </div>

      <div className="mt-6">
        <RecentReports reports={reports} />
      </div>
    </div>
  )
}
