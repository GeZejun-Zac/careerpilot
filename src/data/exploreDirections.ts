export interface ExploreDirection {
  id: string
  label: string
  tagline: string
  sampleId: string
  skillIds: string[]
  icon: 'code' | 'ai' | 'stack'
}

/** 分析工作区的起点：只负责载入示例 JD，不代表用户能力或方向评估结果 */
export const EXPLORE_DIRECTIONS: ExploreDirection[] = [
  {
    id: 'frontend',
    label: '前端开发',
    tagline: '把界面想法变成真正可用的产品',
    sampleId: 'frontend',
    skillIds: ['html-css', 'javascript', 'react', 'typescript'],
    icon: 'code',
  },
  {
    id: 'ai',
    label: 'AI 应用开发',
    tagline: '让模型能力进入真实业务流程',
    sampleId: 'ai',
    skillIds: ['python', 'llm', 'ai-agent'],
    icon: 'ai',
  },
  {
    id: 'fullstack',
    label: '全栈开发',
    tagline: '从页面到接口，独立完成一个产品',
    sampleId: 'fullstack',
    skillIds: ['react', 'nodejs', 'mysql', 'docker'],
    icon: 'stack',
  },
]
