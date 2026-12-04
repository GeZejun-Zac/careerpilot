import type {
  AnalysisProvider,
  AnalyzeRequest,
  JDSkillRequirement,
  SkillCategory,
  SkillExtractionOutcome,
} from '../../types'

const CATEGORIES: SkillCategory[] = ['前端开发', '后端开发', '数据与算法', '人工智能', '通用能力']

/**
 * 真实大模型接入示例（预留）。
 *
 * 安全约定：前端只请求自建后端代理，API Key 只能保存在服务端环境变量中，
 * 严禁通过 VITE_ 变量注入前端。后端需实现 POST /api/analyze-jd，入参：
 *   { jdText: string, jobTitle?: string, company?: string }
 * 出参：
 *   { requirements: Array<{ skillId, name, category, level, weight, mentions, evidence }>, notes?: string }
 */
function normalizeRequirements(payload: unknown): JDSkillRequirement[] {
  if (!Array.isArray(payload)) {
    throw new Error('分析服务返回的数据缺少 requirements 字段')
  }
  return payload.map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`分析服务返回的第 ${index + 1} 条技能数据格式不正确`)
    }
    const record = item as Record<string, unknown>
    const name = typeof record.name === 'string' ? record.name : ''
    if (!name) {
      throw new Error(`分析服务返回的第 ${index + 1} 条技能缺少名称`)
    }
    const level = record.level === 'preferred' ? 'preferred' : 'must'
    const category = CATEGORIES.includes(record.category as SkillCategory)
      ? (record.category as SkillCategory)
      : '通用能力'
    return {
      skillId: typeof record.skillId === 'string' && record.skillId ? record.skillId : `remote-${index}`,
      name,
      category,
      level,
      weight: typeof record.weight === 'number' ? record.weight : level === 'must' ? 1 : 0.55,
      mentions: typeof record.mentions === 'number' ? record.mentions : 1,
      evidence: Array.isArray(record.evidence)
        ? record.evidence.filter((line): line is string => typeof line === 'string').slice(0, 2)
        : [],
    } satisfies JDSkillRequirement
  })
}

export function createRemoteProvider(baseUrl: string): AnalysisProvider {
  const endpoint = `${baseUrl.replace(/\/+$/, '')}/api/analyze-jd`
  return {
    id: 'remote-llm',
    label: '真实大模型分析（后端代理）',
    isDemo: false,
    async extractSkills(input: AnalyzeRequest): Promise<SkillExtractionOutcome> {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jdText: input.jdText,
          jobTitle: input.jobTitle,
          company: input.company,
        }),
      })
      if (!response.ok) {
        throw new Error(`分析服务请求失败（HTTP ${response.status}）`)
      }
      const data: unknown = await response.json()
      const record = (data ?? {}) as Record<string, unknown>
      return {
        requirements: normalizeRequirements(record.requirements),
        notes: typeof record.notes === 'string' ? record.notes : undefined,
      }
    },
  }
}
