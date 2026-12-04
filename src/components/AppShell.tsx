import type { ReactNode } from 'react'
import {
  ArrowUpRight,
  FileSearch,
  History,
  House,
  Plus,
} from 'lucide-react'
import { hrefFor } from '../lib/router'
import { BrandMark } from './BrandMark'

export type NavKey = 'home' | 'analyze' | 'history'

const NAV_ITEMS: {
  key: NavKey
  label: string
  path: string
  icon: typeof House
}[] = [
  { key: 'home', label: '产品首页', path: '/', icon: House },
  { key: 'analyze', label: '岗位分析', path: '/analyze', icon: FileSearch },
  { key: 'history', label: '历史记录', path: '/history', icon: History },
]

export function AppShell({
  active,
  children,
}: {
  active: NavKey
  children: ReactNode
}) {
  const current = NAV_ITEMS.find((item) => item.key === active) ?? NAV_ITEMS[0]
  const headerAction =
    active === 'analyze'
      ? { label: '历史记录', path: '/history', icon: ArrowUpRight }
      : { label: '新建分析', path: '/analyze', icon: Plus }
  const HeaderActionIcon = headerAction.icon

  return (
    <div className="workspace-bg min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[232px] flex-col bg-sidebar lg:flex">
        <a
          href={hrefFor('/')}
          className="flex h-14 shrink-0 items-center gap-2.5 border-b border-sidebar-line px-5"
        >
          <BrandMark />
          <span className="min-w-0 leading-none">
            <span className="block truncate text-[13px] font-semibold tracking-[-0.01em] text-sidebar-ink">
              CareerPilot
            </span>
            <span className="mt-1 block truncate text-[9px] tracking-[0.04em] text-sidebar-muted">
              职业成长工作台
            </span>
          </span>
        </a>

        <nav className="flex-1 px-3 py-5" aria-label="主导航">
          <p className="px-2 pb-2 font-mono text-[9px] uppercase tracking-[0.16em] text-sidebar-muted">
            Workspace
          </p>
          <div className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.key
              const Icon = item.icon
              return (
                <a
                  key={item.key}
                  href={hrefFor(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex h-9 items-center gap-2.5 rounded-control px-2.5 text-[12px] transition-colors ${
                    isActive
                      ? 'bg-white/[0.06] font-medium text-sidebar-ink'
                      : 'text-sidebar-muted hover:bg-white/[0.04] hover:text-sidebar-ink'
                  }`}
                >
                  {isActive && (
                    <span className="absolute inset-y-1.5 left-0 w-[2px] rounded-full bg-brand-400" />
                  )}
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-brand-300' : 'text-sidebar-muted'}`}
                    strokeWidth={1.7}
                  />
                  {item.label}
                </a>
              )
            })}
          </div>
        </nav>

        <div className="border-t border-sidebar-line p-3">
          <div className="rounded-control border border-sidebar-line bg-sidebar-soft px-3 py-3">
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-sidebar-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
              本地演示模式
            </p>
            <p className="mt-1.5 text-[9px] leading-4 text-sidebar-muted">
              规则引擎 · 无外部请求
              <br />
              数据仅保存在当前浏览器
            </p>
          </div>
          <p className="mt-3 px-1 text-[9px] leading-4 text-sidebar-muted">
            2026 Qoder 高校创造力大赛
            <br />
            参赛作品 · v1.0
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-[232px]">
        <header className="sticky top-0 z-30 border-b border-line bg-surface/85 backdrop-blur-md">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <a href={hrefFor('/')} className="flex items-center gap-2 lg:hidden">
                <BrandMark size="sm" />
                <span className="text-[12px] font-semibold tracking-[-0.01em] text-ink">
                  CareerPilot
                </span>
              </a>
              <span className="hidden text-[11px] text-steel-400 lg:inline">CareerPilot</span>
              <span className="hidden text-[11px] text-line-strong lg:inline">/</span>
              <span className="truncate text-[12px] font-medium text-ink">{current.label}</span>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="hidden items-center gap-1.5 text-[10px] text-ink-muted sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                Local · 演示模式
              </span>
              <span className="hidden h-3 w-px bg-line sm:block" />
              <a
                href={hrefFor(headerAction.path)}
                className="btn btn-primary h-10 gap-1 px-3.5 text-[11px] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/35 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                {headerAction.label}
                <HeaderActionIcon
                  className={`h-3 w-3 ${headerAction.icon === ArrowUpRight ? 'btn-arrow' : ''}`}
                />
              </a>
            </div>
          </div>

          <nav className="grid grid-cols-3 border-t border-line lg:hidden" aria-label="移动端导航">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.key
              return (
                <a
                  key={item.key}
                  href={hrefFor(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex h-9 items-center justify-center text-[11px] transition-colors ${
                    isActive ? 'font-semibold text-ink' : 'text-ink-muted'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-4 bottom-0 h-[2px] bg-action" />
                  )}
                </a>
              )
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        <footer className="mx-auto w-full max-w-[1500px] px-4 pb-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1 border-t border-line pt-4 text-[10px] text-steel-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 CareerPilot · 2026 Qoder 高校创造力大赛参赛作品</p>
            <p>本地规则引擎 · 数据仅保存在当前浏览器</p>
          </div>
        </footer>
      </div>
    </div>
  )
}
