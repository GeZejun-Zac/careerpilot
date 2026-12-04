import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDownWideNarrow,
  ChevronDown,
  Clock3,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import type { AnalysisReport } from '../types'
import { clearReports, deleteReport, loadReports } from '../lib/storage'
import { formatDate, formatDateTime } from '../lib/format'
import { EASE_OUT } from '../lib/motion'
import { Button } from '../components/ui/Button'
import { DemoBadge } from '../components/ui/Badges'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'
import { ScrollReveal } from '../components/motion/ScrollReveal'
import { ArchiveEmptyState } from '../components/history/ArchiveEmptyState'
import { ArchiveRecord } from '../components/history/ArchiveRecord'
import { useToast } from '../components/Toast'

type RangeKey = 'all' | '7d' | '30d' | '90d'
type SortKey = 'recent' | 'match'

const RANGE_OPTIONS: { value: RangeKey; label: string }[] = [
  { value: 'all', label: '全部时间' },
  { value: '7d', label: '近 7 天' },
  { value: '30d', label: '近 30 天' },
  { value: '90d', label: '近 90 天' },
]

const DAY = 24 * 60 * 60 * 1000

function timestamp(iso: string): number {
  const value = Date.parse(iso)
  return Number.isFinite(value) ? value : 0
}

function dateStamp(iso: string): { date: string; time: string } {
  const full = formatDateTime(iso)
  return {
    date: formatDate(iso),
    time: full.split(' ')[1] ?? '',
  }
}

export function HistoryPage() {
  const { showToast } = useToast()
  const reduce = useReducedMotion()
  const [reports, setReports] = useState<AnalysisReport[]>(() => loadReports())
  const [query, setQuery] = useState('')
  const [range, setRange] = useState<RangeKey>('all')
  const [sort, setSort] = useState<SortKey>('recent')
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const stats = useMemo(() => {
    const now = Date.now()
    const sorted = [...reports].sort((a, b) => timestamp(b.createdAt) - timestamp(a.createdAt))
    const recent30 = reports.filter(
      (report) => now - timestamp(report.createdAt) <= 30 * DAY,
    ).length
    const average =
      reports.length > 0
        ? Math.round(reports.reduce((sum, report) => sum + report.readiness, 0) / reports.length)
        : 0
    return {
      total: reports.length,
      recent30,
      average,
      latest: sorted[0],
    }
  }, [reports])

  const filtered = useMemo(() => {
    const now = Date.now()
    const days = range === 'all' ? null : Number(range.replace('d', ''))
    const keyword = query.trim().toLowerCase()

    return reports
      .filter((report) => {
        if (days !== null) {
          const created = timestamp(report.createdAt)
          if (!created || now - created > days * DAY) return false
        }
        if (!keyword) return true
        const haystack = [
          report.jobTitle,
          report.company,
          ...report.gaps.map((gap) => gap.name),
          ...report.plan.map((item) => item.name),
        ]
          .join(' ')
          .toLowerCase()
        return haystack.includes(keyword)
      })
      .sort((a, b) => {
        if (sort === 'match') {
          if (b.readiness !== a.readiness) return b.readiness - a.readiness
        }
        return timestamp(b.createdAt) - timestamp(a.createdAt)
      })
  }, [reports, query, range, sort])

  const hasFilter = query.trim().length > 0 || range !== 'all'

  const handleDelete = (id: string) => {
    setReports(deleteReport(id))
    setPendingDelete(null)
    showToast('已删除该份探索档案', 'info')
  }

  const handleClear = () => {
    clearReports()
    setReports([])
    setConfirmClear(false)
    setPendingDelete(null)
    showToast('已清空全部探索档案', 'info')
  }

  const resetFilters = () => {
    setQuery('')
    setRange('all')
    setSort('recent')
  }

  return (
    <div>
      <motion.header
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5"
      >
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-steel-500">
            <span>Career archive</span>
            <span className="text-line-strong">/</span>
            <span>Local storage</span>
          </div>
          <h1 className="mt-2 text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[32px]">
            我的职业探索档案
          </h1>
          <p className="mt-2 max-w-2xl text-[12px] leading-5 text-ink-muted">
            {reports.length > 0
              ? `这里保存着 ${reports.length} 次真实分析。每一次自评、每一条路线，都可以回到当时的上下文。`
              : '完成第一份岗位分析后，你的能力差距与成长路线会保存在这里。'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DemoBadge />
          {reports.length > 0 &&
            (confirmClear ? (
              <div className="flex flex-wrap items-center gap-2 rounded-control border border-rose-200 bg-rose-50 px-2.5 py-1">
                <span className="text-[10px] text-rose-700">确认清空全部档案？</span>
                <Button size="sm" variant="danger" onClick={handleClear}>
                  确认清空
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmClear(false)}>
                  取消
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmClear(true)}
                icon={<Trash2 className="h-3.5 w-3.5" />}
              >
                清空档案
              </Button>
            ))}
        </div>
      </motion.header>

      {reports.length === 0 ? (
        <ScrollReveal>
          <ArchiveEmptyState />
        </ScrollReveal>
      ) : (
        <>
          <ScrollReveal>
            <dl className="mt-4 grid grid-cols-2 overflow-hidden rounded-panel border border-line bg-white sm:grid-cols-4">
              {[
                { label: '探索档案', value: stats.total, suffix: '份' },
                { label: '近 30 天', value: stats.recent30, suffix: '次' },
                { label: '平均匹配度', value: stats.average, suffix: '/ 100' },
              ].map((item, index) => (
                <div
                  key={item.label}
                  className={`px-4 py-3.5 ${index > 0 ? 'border-l border-line' : ''} ${
                    index === 2 ? 'col-span-2 border-t border-line sm:col-span-1 sm:border-t-0' : ''
                  }`}
                >
                  <dd className="font-mono text-[21px] font-semibold leading-none tabular-nums tracking-[-0.02em] text-ink">
                    <AnimatedNumber value={item.value} />
                    <span className="ml-1 text-[9px] font-normal text-steel-500">{item.suffix}</span>
                  </dd>
                  <dt className="mt-1.5 text-[9px] text-steel-500">{item.label}</dt>
                </div>
              ))}
              <div className="col-span-2 border-t border-line px-4 py-3.5 sm:col-span-1 sm:border-l sm:border-t-0">
                <dd className="font-mono text-[13px] font-semibold leading-none text-ink">
                  {stats.latest ? formatDate(stats.latest.createdAt) : '—'}
                </dd>
                <dt className="mt-1.5 text-[9px] text-steel-500">最近一次分析</dt>
              </div>
            </dl>
          </ScrollReveal>

          <ScrollReveal delay={0.04}>
            <div className="mt-4 rounded-panel border border-line bg-white p-3">
              <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
                <label className="relative min-w-0 flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-steel-400"
                    strokeWidth={1.8}
                  />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="搜索岗位、公司或技能，例如 React / 数据分析"
                    aria-label="搜索探索档案"
                    className="field h-10 py-0 pl-9 pr-9 text-[11px]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="清除搜索"
                      className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-steel-400 transition-colors hover:bg-canvas hover:text-ink"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="relative inline-flex h-10 items-center gap-1.5 rounded-control border border-line bg-white pl-2.5 pr-1 text-[10px] text-ink-muted">
                    <Clock3 className="h-3.5 w-3.5 text-steel-400" strokeWidth={1.8} />
                    <select
                      value={range}
                      onChange={(event) => setRange(event.target.value as RangeKey)}
                      aria-label="按时间筛选"
                      className="h-full cursor-pointer appearance-none bg-transparent py-0 pr-5 text-[10.5px] text-ink outline-none"
                    >
                      {RANGE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-steel-400"
                      strokeWidth={1.8}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setSort((prev) => (prev === 'recent' ? 'match' : 'recent'))}
                    aria-label={`当前按${sort === 'recent' ? '最近分析' : '匹配度'}排序，点击切换`}
                    aria-pressed={sort === 'match'}
                    className="btn h-10 gap-1.5 rounded-control border border-line bg-white px-3 text-[10.5px] text-ink-soft hover:border-action/35 hover:text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/25"
                  >
                    <ArrowDownWideNarrow className="h-3.5 w-3.5" strokeWidth={1.8} />
                    {sort === 'recent' ? '最近分析' : '匹配度优先'}
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
                <p className="font-mono text-[9px] text-steel-500">
                  显示 {filtered.length} / {reports.length} 份档案
                  <span className="mx-1.5 text-line-strong">|</span>
                  {sort === 'recent' ? '按最近分析排序' : '按匹配度从高到低排序'}
                </p>
                {hasFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-[9.5px] font-medium text-action underline decoration-action/30 underline-offset-4 hover:decoration-action"
                  >
                    清除筛选
                  </button>
                )}
              </div>
            </div>
          </ScrollReveal>

          {filtered.length === 0 ? (
            <ScrollReveal>
              <div className="mt-5 rounded-panel border border-dashed border-line-strong bg-white px-6 py-12 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-line bg-canvas text-steel-400">
                  <Search className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <h2 className="mt-3 text-[14px] font-semibold text-ink">没有找到匹配的档案</h2>
                <p className="mx-auto mt-1.5 max-w-sm text-[11px] leading-5 text-ink-muted">
                  试试更短的岗位关键词，或扩大时间范围。搜索只会在当前浏览器的真实记录中进行。
                </p>
                <div className="mt-4 flex justify-center">
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    清除筛选条件
                  </Button>
                </div>
              </div>
            </ScrollReveal>
          ) : (
            <ScrollReveal delay={0.06}>
              <ol className="relative mt-5 space-y-3">
                <span
                  className="absolute bottom-6 left-[72px] top-6 hidden w-px bg-line md:block"
                  aria-hidden="true"
                />
                {filtered.map((report) => {
                  const stamp = dateStamp(report.createdAt)
                  return (
                    <li key={report.id} className="relative md:pl-[98px]">
                      <div className="absolute left-0 top-5 hidden w-[58px] text-right md:block">
                        <p className="font-mono text-[9px] leading-4 text-ink">{stamp.date}</p>
                        <p className="mt-0.5 font-mono text-[8.5px] text-steel-500">{stamp.time}</p>
                      </div>
                      <span
                        className="absolute left-[68px] top-[26px] hidden h-2.5 w-2.5 rounded-full border-2 border-white bg-action shadow-[0_0_0_1px_rgba(38,59,89,0.25)] md:block"
                        aria-hidden="true"
                      />
                      <ArchiveRecord
                        report={report}
                        pendingDelete={pendingDelete === report.id}
                        onRequestDelete={() => setPendingDelete(report.id)}
                        onCancelDelete={() => setPendingDelete(null)}
                        onDelete={() => handleDelete(report.id)}
                      />
                    </li>
                  )
                })}
              </ol>
            </ScrollReveal>
          )}

          <ScrollReveal>
            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] text-steel-500">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-brand-500" />
              档案仅保存在当前浏览器 localStorage，清除浏览器数据会同时删除。
            </p>
          </ScrollReveal>
        </>
      )}
    </div>
  )
}
