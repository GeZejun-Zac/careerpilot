import { SKILL_BY_ID } from '../data/skills'
import type {
  JDSkillRequirement,
  LearningPathItem,
  LearningResource,
  PlanStep,
  SkillGap,
} from '../types'

const WEEKS_BY_GAP: Record<number, number> = { 1: 2, 2: 3, 3: 4, 4: 5 }
const HOURS_PER_WEEK = 6

const PRIORITY_RANK: Record<LearningPathItem['priority'], number> = {
  高: 0,
  中: 1,
  低: 2,
}

const GENERIC_RESOURCES: LearningResource[] = [
  { title: '检索该技能的官方文档与入门教程，优先阅读前两章', type: '官方文档' },
]

function buildSteps(
  name: string,
  focus: string,
  projectIdea: string,
  jdHint: string | undefined,
): PlanStep[] {
  return [
    {
      title: '第一阶段 · 夯实基础',
      detail: `围绕「${focus}」系统学习 ${name}：先通读官方文档或入门教程，完成每章示例，并用自己的话整理一份知识笔记。`,
    },
    {
      title: '第二阶段 · 项目实战',
      detail: `完成一个可展示的小项目：${projectIdea}。把代码或产物整理到 GitHub / 作品集，作为简历素材。`,
    },
    {
      title: '第三阶段 · 查漏补缺',
      detail: jdHint
        ? `对照 JD 原文中的要求：「${jdHint}」逐条自测，整理 3-5 个高频面试问题，补齐薄弱环节后做一次模拟面试。`
        : `对照目标岗位的常见要求逐条自测，整理 3-5 个高频面试问题，补齐薄弱环节后做一次模拟面试。`,
    },
  ]
}

export interface PlanResult {
  plan: LearningPathItem[]
  totalWeeks: number
  totalHours: number
}

export function generatePlan(
  gaps: SkillGap[],
  requirements: JDSkillRequirement[],
): PlanResult {
  const requirementMap = new Map(requirements.map((item) => [item.skillId, item]))

  const items = gaps
    .filter((gap) => gap.gap > 0)
    .sort((a, b) => {
      const priorityDiff = PRIORITY_RANK[a.priority as '高' | '中' | '低'] -
        PRIORITY_RANK[b.priority as '高' | '中' | '低']
      if (priorityDiff !== 0) return priorityDiff
      if (a.level !== b.level) return a.level === 'must' ? -1 : 1
      if (b.gap !== a.gap) return b.gap - a.gap
      return b.weight - a.weight
    })

  let cursor = 1
  const plan: LearningPathItem[] = items.map((gap) => {
    const definition = SKILL_BY_ID[gap.skillId]
    const weeks = WEEKS_BY_GAP[gap.gap] ?? 3
    const startWeek = cursor
    cursor += weeks

    const hint = requirementMap.get(gap.skillId)?.evidence[0]
    const jdHint = hint && hint.length > 60 ? `${hint.slice(0, 60)}…` : hint

    return {
      skillId: gap.skillId,
      name: gap.name,
      category: gap.category,
      priority: gap.priority as '高' | '中' | '低',
      level: gap.level,
      gap: gap.gap,
      weeks,
      hours: weeks * HOURS_PER_WEEK,
      startWeek,
      steps: buildSteps(
        gap.name,
        definition?.focus ?? '该技能的核心概念与常用工具',
        definition?.projectIdea ?? '结合岗位要求完成一个可展示的小练习',
        jdHint,
      ),
      resources: definition?.resources?.length ? definition.resources : GENERIC_RESOURCES,
      projectIdea: definition?.projectIdea ?? '结合岗位要求完成一个可展示的小练习',
      jdHint,
    }
  })

  const totalWeeks = plan.reduce((sum, item) => sum + item.weeks, 0)
  const totalHours = plan.reduce((sum, item) => sum + item.hours, 0)

  return { plan, totalWeeks, totalHours }
}
