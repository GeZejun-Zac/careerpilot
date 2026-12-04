import type { AnalysisReport } from '../types'

const RECORDS_KEY = 'ai-career-agent:records:v1'
const PROFILE_KEY = 'ai-career-agent:profile:v1'
const MAX_RECORDS = 30

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // 存储空间不足或被禁用时静默降级，不影响核心流程
  }
}

export function loadReports(): AnalysisReport[] {
  const raw = safeGet(RECORDS_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is AnalysisReport =>
        Boolean(item) && typeof item.id === 'string' && Array.isArray(item.gaps),
    )
  } catch {
    return []
  }
}

function persistReports(reports: AnalysisReport[]): void {
  safeSet(RECORDS_KEY, JSON.stringify(reports.slice(0, MAX_RECORDS)))
}

export function upsertReport(report: AnalysisReport): AnalysisReport[] {
  const existing = loadReports().filter((item) => item.id !== report.id)
  const next = [report, ...existing].slice(0, MAX_RECORDS)
  persistReports(next)
  return next
}

export function deleteReport(id: string): AnalysisReport[] {
  const next = loadReports().filter((item) => item.id !== id)
  persistReports(next)
  return next
}

export function clearReports(): void {
  persistReports([])
}

export function findReport(id: string): AnalysisReport | undefined {
  return loadReports().find((item) => item.id === id)
}

/** 技能自评档案：重新分析同类岗位时自动带入上次的自评结果 */
export function loadSkillProfile(): Record<string, number> {
  const raw = safeGet(PROFILE_KEY)
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const profile: Record<string, number> = {}
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'number' && value >= 0 && value <= 4) {
        profile[key] = value
      }
    }
    return profile
  } catch {
    return {}
  }
}

export function saveSkillProfile(ratings: Record<string, number>): void {
  const merged = { ...loadSkillProfile(), ...ratings }
  safeSet(PROFILE_KEY, JSON.stringify(merged))
}

const DRAFT_KEY = 'ai-career-agent:draft:v1'

export interface AnalysisDraft {
  jobTitle: string
  company: string
  jdText: string
}

/** 首页快速入口 → 分析编辑器的一次性草稿，不进入历史记录 */
export function saveAnalysisDraft(draft: AnalysisDraft): void {
  try {
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  } catch {
    // 草稿写入失败时仍可进入分析页手动粘贴
  }
}

export function takeAnalysisDraft(): AnalysisDraft | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    window.sessionStorage.removeItem(DRAFT_KEY)
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    if (typeof parsed.jdText !== 'string' || parsed.jdText.trim().length === 0) return null
    return {
      jobTitle: typeof parsed.jobTitle === 'string' ? parsed.jobTitle : '',
      company: typeof parsed.company === 'string' ? parsed.company : '',
      jdText: parsed.jdText,
    }
  } catch {
    return null
  }
}
