import type { JDSkillRequirement } from '../../types'
import { CATEGORY_ORDER, CATEGORY_STYLES } from '../../data/skills'
import { Stagger, StaggerItem } from '../motion/Stagger'
import { RequirementCard } from './RequirementCard'

const PRIORITY_LEVEL: Record<JDSkillRequirement['level'], number> = {
  must: 0,
  preferred: 1,
}

export function RequirementBoard({
  requirements,
  layout = 'wide',
}: {
  requirements: JDSkillRequirement[]
  layout?: 'wide' | 'stacked'
}) {
  const groups = CATEGORY_ORDER.map((category) => {
    const items = requirements
      .filter((item) => item.category === category)
      .sort((a, b) => {
        const level = PRIORITY_LEVEL[a.level] - PRIORITY_LEVEL[b.level]
        if (level !== 0) return level
        if (b.weight !== a.weight) return b.weight - a.weight
        return b.mentions - a.mentions
      })
    return { category, items }
  }).filter((group) => group.items.length > 0)

  return (
    <Stagger
      className={
        layout === 'stacked'
          ? 'grid grid-cols-1 items-start gap-2.5 p-3 sm:p-3.5'
          : 'grid items-start gap-3 p-4 md:grid-cols-2 sm:p-5 xl:grid-cols-3'
      }
    >
      {groups.map((group, index) => {
        const must = group.items.filter((item) => item.level === 'must').length
        const preferred = group.items.length - must
        const style = CATEGORY_STYLES[group.category]
        return (
          <StaggerItem key={group.category} className="h-full">
            <section className="overflow-hidden rounded-[6px] border border-line bg-white">
              <div className="flex items-center gap-2 border-b border-line bg-canvas/40 px-3 py-2.5">
                <span className="font-mono text-[8.5px] text-steel-400">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
                <h3 className="min-w-0 flex-1 truncate text-[11px] font-semibold text-ink">
                  {group.category}
                </h3>
                <span className="font-mono text-[8.5px] text-steel-500">
                  {group.items.length} 项
                </span>
              </div>
              <div>
                {group.items.map((item) => (
                  <RequirementCard key={item.skillId} requirement={item} />
                ))}
              </div>
              <p className="border-t border-line px-3 py-1.5 text-[8.5px] text-steel-500">
                必须 {must} · 加分 {preferred}
                <span className="ml-1.5 text-steel-400">点击技能查看 JD 原文</span>
              </p>
            </section>
          </StaggerItem>
        )
      })}
    </Stagger>
  )
}
