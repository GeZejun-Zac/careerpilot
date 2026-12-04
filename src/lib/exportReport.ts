import type { AnalysisReport } from '../types'
import { RATING_LABELS } from './gapAnalyzer'

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('zh-CN', { hour12: false })
}

export function buildReportMarkdown(report: AnalysisReport): string {
  const lines: string[] = []
  lines.push(`# 职业成长报告 · ${report.jobTitle}`)
  lines.push('')
  lines.push(`- 目标公司：${report.company || '—'}`)
  lines.push(`- 生成时间：${formatDate(report.createdAt)}`)
  lines.push(`- 分析引擎：${report.providerLabel}${report.isDemo ? '（演示模式，未调用大模型）' : ''}`)
  lines.push(`- 岗位准备度：${report.readiness}%`)
  lines.push(`- 学习周期：约 ${report.totalWeeks} 周 / ${report.totalHours} 小时（按每周 6 小时估算）`)
  lines.push('')

  lines.push('## 技能评估')
  lines.push('')
  lines.push('| 技能 | 要求 | 当前等级 | 目标等级 | 差距 | 状态 |')
  lines.push('| --- | --- | --- | --- | --- | --- |')
  for (const gap of report.gaps) {
    lines.push(
      `| ${gap.name} | ${gap.level === 'must' ? '必须' : '加分'} | ${RATING_LABELS[gap.current]} | ${
        RATING_LABELS[gap.target]
      } | ${gap.gap} | ${gap.status} |`,
    )
  }
  lines.push('')

  lines.push('## 个性化学习路线')
  lines.push('')
  if (report.plan.length === 0) {
    lines.push('已满足当前 JD 的全部技能要求，建议保持练习并准备面试。')
    lines.push('')
  }
  for (const item of report.plan) {
    const endWeek = item.startWeek + item.weeks - 1
    lines.push(`### 第 ${item.startWeek}-${endWeek} 周 · ${item.name}（优先级：${item.priority}）`)
    lines.push('')
    lines.push(`- 建议投入：${item.weeks} 周，约 ${item.hours} 小时`)
    lines.push(`- 项目建议：${item.projectIdea}`)
    lines.push('')
    item.steps.forEach((step, index) => {
      lines.push(`${index + 1}. **${step.title}**：${step.detail}`)
    })
    lines.push('')
    if (item.resources.length > 0) {
      lines.push('学习资源：')
      for (const resource of item.resources) {
        lines.push(`- [${resource.type}] ${resource.title}${resource.url ? ` - ${resource.url}` : ''}`)
      }
      lines.push('')
    }
  }

  lines.push('## JD 原文')
  lines.push('')
  lines.push('```text')
  lines.push(report.jdText.trim())
  lines.push('```')
  lines.push('')
  lines.push('> 本报告由 AI 大学生职业成长助手生成。演示模式下使用本地规则引擎，未调用真实大模型。')
  return lines.join('\n')
}

export function downloadReportMarkdown(report: AnalysisReport): void {
  const blob = new Blob([buildReportMarkdown(report)], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  const date = new Date(report.createdAt)
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(
    date.getDate(),
  ).padStart(2, '0')}`
  anchor.href = url
  anchor.download = `职业成长报告-${report.jobTitle}-${stamp}.md`
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}
