import { Info } from 'lucide-react'

export function DemoNotice({ className = '' }: { className?: string }) {
  return (
    <div className={`flex gap-2.5 rounded-panel border border-line bg-white px-4 py-3 ${className}`}>
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-steel-400" />
      <div>
        <p className="text-[11px] font-medium text-ink">产品边界</p>
        <p className="mt-1 text-[11px] leading-5 text-ink-muted">
          技能提取由本地规则引擎完成，未调用任何真实大模型 API；学习计划基于规则模板生成。产品已预留后端
          AI 分析接口，接入真实模型后无需改动前端交互。
        </p>
      </div>
    </div>
  )
}
