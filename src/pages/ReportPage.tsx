import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Download, History as HistoryIcon, Search, Trash2 } from 'lucide-react'
import { deleteReport, findReport } from '../lib/storage'
import { downloadReportMarkdown } from '../lib/exportReport'
import { hrefFor, navigate } from '../lib/router'
import { EASE_OUT } from '../lib/motion'
import { Button } from '../components/ui/Button'
import { ReportView } from '../components/ReportView'
import { useToast } from '../components/Toast'

export function ReportPage({ id }: { id: string }) {
  const { showToast } = useToast()
  const report = useMemo(() => findReport(id), [id])
  const [confirmDelete, setConfirmDelete] = useState(false)
  const reduce = useReducedMotion()

  if (!report) {
    return (
      <div className="mx-auto max-w-lg">
        <a
          href={hrefFor('/history')}
          className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回历史记录
        </a>
        <div className="mt-4 rounded-panel border border-dashed border-line-strong bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-control border border-line bg-canvas text-steel-400">
            <HistoryIcon className="h-4 w-4" />
          </div>
          <h1 className="mt-3 text-[15px] font-semibold text-ink">未找到这份报告</h1>
          <p className="mx-auto mt-1.5 max-w-sm text-[11px] leading-5 text-ink-muted">
            报告可能已被删除，或历史记录不在当前浏览器中（数据仅保存在本地 localStorage）。
          </p>
          <div className="mt-5 flex justify-center">
            <Button onClick={() => navigate('/analyze')} icon={<Search className="h-3.5 w-3.5" />}>
              开始新分析
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const handleExport = () => {
    downloadReportMarkdown(report)
    showToast('已导出 Markdown 报告', 'success')
  }

  const handleDelete = () => {
    deleteReport(report.id)
    showToast('已删除该报告', 'info')
    navigate('/history')
  }

  return (
    <div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3"
      >
        <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-steel-500">
          <a
            href={hrefFor('/history')}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3 w-3" />
            历史记录
          </a>
          <span className="text-line-strong">/</span>
          <span>报告详情</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            icon={<Download className="h-3.5 w-3.5" />}
          >
            导出 Markdown
          </Button>
          {confirmDelete ? (
            <>
              <span className="px-1 text-[10px] text-rose-700">确认删除该报告？</span>
              <Button
                variant="danger"
                size="sm"
                onClick={handleDelete}
                icon={<Trash2 className="h-3.5 w-3.5" />}
              >
                删除
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                取消
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              icon={<Trash2 className="h-3.5 w-3.5" />}
            >
              删除报告
            </Button>
          )}
        </div>
      </motion.div>
      <ReportView report={report} />
    </div>
  )
}
