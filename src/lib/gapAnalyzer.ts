import type { JDSkillRequirement, SkillGap } from '../types'

export const RATING_LABELS = ['未接触', '了解概念', '基础使用', '熟练应用', '精通'] as const

export const TARGET_LEVEL_TEXT: Record<JDSkillRequirement['level'], string> = {
  must: '目标等级：熟练应用',
  preferred: '目标等级：基础使用',
}

export function targetFor(level: JDSkillRequirement['level']): number {
  return level === 'must' ? 3 : 2
}

export function computeGaps(
  requirements: JDSkillRequirement[],
  ratings: Record<string, number>,
): SkillGap[] {
  return requirements.map((requirement) => {
    const target = targetFor(requirement.level)
    const raw = ratings[requirement.skillId]
    const current = typeof raw === 'number' ? Math.min(4, Math.max(0, raw)) : 0
    const gap = Math.max(0, target - current)

    let priority: SkillGap['priority'] = '—'
    if (gap > 0) {
      if (requirement.level === 'must') {
        priority = gap >= 2 ? '高' : '中'
      } else {
        priority = gap >= 2 ? '中' : '低'
      }
    }

    const status: SkillGap['status'] =
      gap === 0 ? '已具备' : gap === 1 ? '接近达标' : gap === 2 ? '待提升' : '明显不足'

    return {
      skillId: requirement.skillId,
      name: requirement.name,
      category: requirement.category,
      level: requirement.level,
      current,
      target,
      gap,
      priority,
      status,
      weight: requirement.weight,
    }
  })
}

/** 岗位准备度：按 JD 权重加权，计算各技能达标比例的百分比 */
export function computeReadiness(gaps: SkillGap[]): number {
  if (gaps.length === 0) return 0
  const totalWeight = gaps.reduce((sum, gap) => sum + gap.weight, 0)
  if (totalWeight === 0) return 0
  const achieved = gaps.reduce(
    (sum, gap) => sum + gap.weight * Math.min(1, gap.current / gap.target),
    0,
  )
  return Math.round((achieved / totalWeight) * 100)
}
