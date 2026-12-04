export type SkillCategory = '前端开发' | '后端开发' | '数据与算法' | '人工智能' | '通用能力'

export type ResourceType = '官方文档' | '课程' | '练习' | '指南' | '项目'

export interface LearningResource {
  title: string
  type: ResourceType
  url?: string
}

export interface SkillDefinition {
  id: string
  name: string
  aliases: string[]
  category: SkillCategory
  /** 学习重点，用于生成计划步骤 */
  focus: string
  /** 练习项目建议 */
  projectIdea: string
  resources: LearningResource[]
}

export type RequirementLevel = 'must' | 'preferred'

export interface JDSkillRequirement {
  skillId: string
  name: string
  category: SkillCategory
  level: RequirementLevel
  /** 0.5 ~ 1.3 之间，用于计算岗位匹配度 */
  weight: number
  mentions: number
  evidence: string[]
}

export interface SkillGap {
  skillId: string
  name: string
  category: SkillCategory
  level: RequirementLevel
  current: number
  target: number
  gap: number
  priority: '高' | '中' | '低' | '—'
  status: '已具备' | '接近达标' | '待提升' | '明显不足'
  weight: number
}

export interface PlanStep {
  title: string
  detail: string
}

export interface LearningPathItem {
  skillId: string
  name: string
  category: SkillCategory
  priority: '高' | '中' | '低'
  level: RequirementLevel
  gap: number
  weeks: number
  hours: number
  startWeek: number
  steps: PlanStep[]
  resources: LearningResource[]
  projectIdea: string
  jdHint?: string
}

export interface AnalysisReport {
  id: string
  createdAt: string
  jobTitle: string
  company: string
  jdText: string
  requirements: JDSkillRequirement[]
  gaps: SkillGap[]
  plan: LearningPathItem[]
  /** 0-100 岗位准备度 */
  readiness: number
  totalWeeks: number
  totalHours: number
  providerId: string
  providerLabel: string
  isDemo: boolean
}

export interface AnalyzeRequest {
  jdText: string
  jobTitle?: string
  company?: string
}

export interface SkillExtractionOutcome {
  requirements: JDSkillRequirement[]
  /** 可选：引擎附加说明（例如命中词统计） */
  notes?: string
}

/** 分析引擎抽象：本地演示实现与未来的真实大模型实现都遵循此接口 */
export interface AnalysisProvider {
  id: string
  label: string
  isDemo: boolean
  extractSkills(input: AnalyzeRequest): Promise<SkillExtractionOutcome>
}
