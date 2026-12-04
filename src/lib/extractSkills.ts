import { SKILLS } from '../data/skills'
import type {
  AnalyzeRequest,
  JDSkillRequirement,
  RequirementLevel,
  SkillDefinition,
  SkillExtractionOutcome,
} from '../types'

const MUST_SECTION = /(岗位职责|工作职责|任职要求|岗位要求|职位要求|任职资格|我们希望你|职位描述)/
const PREFERRED_SECTION = /(加分项|加分条件|优先条件|优先项|以下条件优先|具备以下条件者优先)/
const PREFERRED_NEARBY = /优先|加分|更佳|有则更好/

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const hasChinese = (value: string) => /[\u4e00-\u9fa5]/.test(value)

const englishPatterns = new Map<string, RegExp>()

function getEnglishPattern(alias: string): RegExp {
  let pattern = englishPatterns.get(alias)
  if (!pattern) {
    // 短别名（如 JS）额外排除前面是「.」的情况，避免把 Node.js 误判成 JavaScript
    const beforeClass = alias.length <= 3 ? '[^A-Za-z0-9._]' : '[^A-Za-z0-9]'
    pattern = new RegExp(
      `(^|${beforeClass})${escapeRegExp(alias)}(?=$|[^A-Za-z0-9])`,
      'gi',
    )
    englishPatterns.set(alias, pattern)
  }
  return pattern
}

interface Occurrence {
  clause: string
  preferred: boolean
  index: number
}

function findOccurrences(line: string, alias: string): number[] {
  const indexes: number[] = []
  if (hasChinese(alias)) {
    let from = 0
    while (from <= line.length) {
      const index = line.indexOf(alias, from)
      if (index === -1) break
      indexes.push(index)
      from = index + alias.length
    }
    return indexes
  }
  const pattern = getEnglishPattern(alias)
  pattern.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(line)) !== null) {
    // 匹配结果包含前置边界字符，因此真实起点需要加上它的长度
    indexes.push(match.index + match[1].length)
    pattern.lastIndex = match.index + match[0].length
  }
  return indexes
}

function isPreferredHere(line: string, start: number, length: number): boolean {
  const nearby = line.slice(start + length, start + length + 12)
  return PREFERRED_NEARBY.test(nearby)
}

function cleanLine(line: string): string {
  return line
    .replace(/^\s*(\d+[.、)）]|[-•·*])\s*/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function scanSkill(
  skill: SkillDefinition,
  lines: { text: string; preferredSection: boolean }[],
): Occurrence[] {
  const occurrences: Occurrence[] = []
  for (const { text, preferredSection } of lines) {
    for (const alias of skill.aliases) {
      for (const index of findOccurrences(text, alias)) {
        occurrences.push({
          clause: text,
          preferred: preferredSection || isPreferredHere(text, index, alias.length),
          index,
        })
      }
    }
  }
  return occurrences
}

function buildRequirement(
  skill: SkillDefinition,
  occurrences: Occurrence[],
): JDSkillRequirement {
  const level: RequirementLevel = occurrences.some((item) => !item.preferred)
    ? 'must'
    : 'preferred'

  const evidence: string[] = []
  for (const item of occurrences) {
    const snippet = item.clause.length > 72 ? `${item.clause.slice(0, 72)}…` : item.clause
    if (snippet && !evidence.includes(snippet)) evidence.push(snippet)
    if (evidence.length >= 2) break
  }

  const base = level === 'must' ? 1 : 0.55
  const frequencyBonus = Math.min(0.3, (occurrences.length - 1) * 0.1)
  const weight = Math.round((base + frequencyBonus) * 100) / 100

  return {
    skillId: skill.id,
    name: skill.name,
    category: skill.category,
    level,
    weight,
    mentions: occurrences.length,
    evidence,
  }
}

export function extractSkills(input: AnalyzeRequest): SkillExtractionOutcome {
  const rawLines = input.jdText.split(/\r?\n/)
  let preferredSection = false

  const lines: { text: string; preferredSection: boolean }[] = []
  for (const rawLine of rawLines) {
    if (PREFERRED_SECTION.test(rawLine)) {
      preferredSection = true
      continue
    }
    if (MUST_SECTION.test(rawLine)) {
      preferredSection = false
      continue
    }
    const text = cleanLine(rawLine)
    if (!text) continue
    lines.push({ text, preferredSection })
  }

  const requirements: JDSkillRequirement[] = []
  for (const skill of SKILLS) {
    const occurrences = scanSkill(skill, lines)
    if (occurrences.length > 0) {
      requirements.push(buildRequirement(skill, occurrences))
    }
  }

  requirements.sort((a, b) => {
    if (a.level !== b.level) return a.level === 'must' ? -1 : 1
    if (b.weight !== a.weight) return b.weight - a.weight
    return a.name.localeCompare(b.name, 'zh-CN')
  })

  const notes =
    requirements.length === 0
      ? '规则引擎未在文本中匹配到词库内的技能关键词，请补充更详细的岗位描述。'
      : `规则引擎共匹配到 ${requirements.length} 项技能关键词，其中必须项 ${
          requirements.filter((item) => item.level === 'must').length
        } 项。`

  return { requirements, notes }
}

/** 从 JD 文本中粗略识别岗位名称，用户未填写时作为兜底 */
export function detectJobTitle(jdText: string): string {
  const head = jdText.slice(0, 400)
  const patterns = [
    /(?:岗位名称|职位名称|应聘职位|招聘岗位)[】\]：:\s]*([^\n，。|]{2,24})/,
    /((?:前端|后端|全栈|服务端|客户端|算法|数据|产品|运营|测试|视觉|交互|Java|Python|AI|机器学习|大模型)[^\n，。、|]{0,12}?(?:实习生|工程师|开发|经理|运营|分析师|研究员|架构师))/,
  ]
  for (const pattern of patterns) {
    const match = head.match(pattern)
    if (match?.[1]) {
      return match[1].replace(/[【】\[\]]/g, '').trim()
    }
  }
  return '目标岗位'
}
