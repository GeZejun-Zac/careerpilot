export type CareerIconKey = 'code' | 'ai' | 'data' | 'product'

export interface CareerSkill {
  skillId: string
  stage: '基础' | '进阶' | '加分'
}

export interface CareerStage {
  title: string
  pace: string
  focus: string
}

export interface CareerDirection {
  id: string
  label: string
  icon: CareerIconKey
  tagline: string
  description: string
  sampleId: string
  skills: CareerSkill[]
  stages: CareerStage[]
  fit: string[]
}

/** 首页职业方向内容：示例路线，不代表用户真实进度 */
export const CAREER_DIRECTIONS: CareerDirection[] = [
  {
    id: 'frontend',
    label: '前端开发',
    icon: 'code',
    tagline: '把设计稿变成真正可用的产品',
    description:
      '适合喜欢即时反馈、热爱打磨界面细节的你。前端是最容易做出可见作品的入口，也是实习岗位上手最快的方向之一。',
    sampleId: 'frontend',
    skills: [
      { skillId: 'html-css', stage: '基础' },
      { skillId: 'javascript', stage: '基础' },
      { skillId: 'react', stage: '进阶' },
      { skillId: 'typescript', stage: '进阶' },
      { skillId: 'frontend-engineering', stage: '进阶' },
      { skillId: 'git', stage: '加分' },
    ],
    stages: [
      { title: '基础三件套', pace: '建议 2–3 周', focus: 'HTML / CSS / JavaScript，先完成一个可交互的静态页面。' },
      { title: '框架与工程', pace: '建议 4–5 周', focus: 'React + TypeScript，用 Vite 搭一个真实的小项目。' },
      { title: '作品与面试', pace: '建议 3–4 周', focus: '打磨 2 个可展示作品，对照 JD 逐条准备面试。' },
    ],
    fit: ['喜欢看到立即的视觉反馈', '愿意持续打磨细节', '想尽快积累可展示作品'],
  },
  {
    id: 'ai',
    label: 'AI 应用开发',
    icon: 'ai',
    tagline: '把大模型能力做成真正可用的产品',
    description:
      '区别于算法研究，AI 应用开发更关注 Prompt、RAG、Agent 与工程落地。适合既想理解模型、又想快速做出产品的你。',
    sampleId: 'ai',
    skills: [
      { skillId: 'python', stage: '基础' },
      { skillId: 'llm', stage: '进阶' },
      { skillId: 'ai-agent', stage: '进阶' },
      { skillId: 'nlp', stage: '加分' },
      { skillId: 'rest-api', stage: '加分' },
      { skillId: 'docker', stage: '加分' },
    ],
    stages: [
      { title: 'Python 与模型 API', pace: '建议 2–3 周', focus: 'Python 基础、调用模型 API，理解 Token 与上下文。' },
      { title: 'RAG 与 Agent 实战', pace: '建议 4–6 周', focus: '搭一个带知识库检索的问答助手，加入工具调用。' },
      { title: '部署与作品集', pace: '建议 3 周', focus: '把 Demo 部署上线，写清架构、评测与局限。' },
    ],
    fit: ['对大模型应用好奇', '愿意边做边学', '想把 Demo 变成可用产品'],
  },
  {
    id: 'data',
    label: '数据分析',
    icon: 'data',
    tagline: '用数据回答真实的业务问题',
    description:
      '从 SQL 取数到指标体系、可视化报告，数据分析是进入互联网的通用入口。适合逻辑清晰、喜欢从现象里找原因的你。',
    sampleId: 'data',
    skills: [
      { skillId: 'sql', stage: '基础' },
      { skillId: 'data-analysis', stage: '基础' },
      { skillId: 'statistics', stage: '进阶' },
      { skillId: 'pandas', stage: '进阶' },
      { skillId: 'bi', stage: '加分' },
    ],
    stages: [
      { title: 'SQL 与统计基础', pace: '建议 2–3 周', focus: '多表查询、聚合与假设检验，能独立取出分析所需数据。' },
      { title: '分析与可视化', pace: '建议 4–5 周', focus: '用 Pandas 完成一次完整的探索性分析并输出图表。' },
      { title: '业务报告', pace: '建议 3–4 周', focus: '围绕一个业务问题写结论先行的分析报告。' },
    ],
    fit: ['喜欢从数据中找答案', '逻辑清晰、有耐心', '想进入互联网或咨询行业'],
  },
  {
    id: 'product',
    label: '产品经理',
    icon: 'product',
    tagline: '把用户的痛点翻译成产品方案',
    description:
      '产品岗看重问题定义、沟通协作与落地能力。适合对人和产品都敏感、愿意推动事情发生的你。',
    sampleId: 'product',
    skills: [
      { skillId: 'product', stage: '基础' },
      { skillId: 'communication', stage: '进阶' },
      { skillId: 'data-analysis', stage: '进阶' },
      { skillId: 'writing', stage: '进阶' },
      { skillId: 'presentation', stage: '加分' },
      { skillId: 'sql', stage: '加分' },
    ],
    stages: [
      { title: '需求与用户', pace: '建议 2 周', focus: '做 5 次用户访谈，把一个模糊想法收敛成明确问题。' },
      { title: 'PRD 与原型', pace: '建议 3–4 周', focus: '写一份完整 PRD，画出可 click-through 的原型。' },
      { title: '项目与复盘', pace: '建议 3–4 周', focus: '跟进一次真实上线，用数据复盘功能效果。' },
    ],
    fit: ['对用户需求敏感', '喜欢组织和推动协作', '愿意用数据验证判断'],
  },
]
