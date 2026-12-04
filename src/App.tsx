import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AppShell, type NavKey } from './components/AppShell'
import { ToastProvider } from './components/Toast'
import { useAppRoute, type AppRoute } from './lib/router'
import { LandingPage } from './pages/LandingPage'
import { AnalyzePage } from './pages/AnalyzePage'
import { HistoryPage } from './pages/HistoryPage'
import { ReportPage } from './pages/ReportPage'
import { Button } from './components/ui/Button'

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-control border border-line bg-white font-mono text-[11px] text-steel-500">
        404
      </div>
      <h1 className="mt-4 text-[22px] font-semibold tracking-[-0.02em] text-ink">页面不存在</h1>
      <p className="mt-2 text-[12px] leading-5 text-ink-muted">链接可能已失效，回到工作台继续。</p>
      <div className="mt-6 flex justify-center">
        <Button
          onClick={() => {
            window.location.hash = '/'
          }}
        >
          返回首页
        </Button>
      </div>
    </div>
  )
}

function workspacePage(route: AppRoute) {
  if (route.name === 'analyze') return <AnalyzePage />
  if (route.name === 'history') return <HistoryPage />
  if (route.name === 'report') return <ReportPage id={route.id} />
  return <NotFoundPage />
}

function App() {
  const route = useAppRoute()
  const reduce = useReducedMotion()

  if (route.name === 'home') {
    return (
      <ToastProvider>
        <LandingPage />
      </ToastProvider>
    )
  }

  const active: NavKey =
    route.name === 'history' || route.name === 'report' ? 'history' : 'analyze'
  const routeKey = route.name === 'report' ? `report-${route.id}` : route.name

  return (
    <ToastProvider>
      <AppShell active={active}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={routeKey}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: 'easeOut' }}
          >
            {workspacePage(route)}
          </motion.div>
        </AnimatePresence>
      </AppShell>
    </ToastProvider>
  )
}

export default App
