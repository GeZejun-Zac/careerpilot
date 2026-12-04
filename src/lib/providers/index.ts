import type { AnalysisProvider } from '../../types'
import { localDemoProvider } from './localDemoProvider'
import { createRemoteProvider } from './remoteProvider'

/**
 * 分析引擎选择策略：
 * - 默认（演示模式）：本地规则引擎，不发起任何网络请求；
 * - 设置了 VITE_ANALYSIS_PROVIDER=remote 且配置了 VITE_ANALYSIS_API_BASE_URL 时，
 *   请求自建后端代理（服务端持有模型 API Key），前端永远不会接触密钥。
 */
export function getAnalysisProvider(): AnalysisProvider {
  const mode = import.meta.env.VITE_ANALYSIS_PROVIDER
  const baseUrl = import.meta.env.VITE_ANALYSIS_API_BASE_URL
  if (mode === 'remote' && baseUrl) {
    return createRemoteProvider(baseUrl)
  }
  return localDemoProvider
}
