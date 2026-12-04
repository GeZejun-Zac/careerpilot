import type {
  AnalysisProvider,
  AnalyzeRequest,
  SkillExtractionOutcome,
} from '../../types'
import { extractSkills } from '../extractSkills'

/** 本地规则引擎：基于技能词库的确定性匹配，不调用任何 AI 服务（演示模式） */
export const localDemoProvider: AnalysisProvider = {
  id: 'local-demo',
  label: '本地规则引擎（演示）',
  isDemo: true,
  async extractSkills(input: AnalyzeRequest): Promise<SkillExtractionOutcome> {
    return extractSkills(input)
  },
}
