import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll } from 'framer-motion'
import { ArrowUpRight, History, Menu, X } from 'lucide-react'
import { BrandMark } from '../BrandMark'
import { hrefFor } from '../../lib/router'
import { scrollToSection } from '../../lib/scroll'

const LINKS = [
  { id: 'careers', label: '职业探索' },
  { id: 'jd-demo', label: '岗位分析' },
  { id: 'roadmap', label: '成长路线' },
  { id: 'scenes', label: '使用场景' },
]

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { scrollYProgress } = useScroll()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const solid = scrolled || menuOpen

  const go = (id: string) => {
    setMenuOpen(false)
    scrollToSection(id)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        solid
          ? 'border-landing-line bg-landing-warm/95 text-landing-ink backdrop-blur-md'
          : 'border-transparent bg-transparent text-white'
      }`}
    >
      <div className="landing-container flex h-[72px] items-center justify-between gap-4">
        <a
          href={hrefFor('/')}
          className="flex min-w-0 items-center gap-2.5"
          aria-label="CareerPilot 首页"
        >
          <BrandMark />
          <span className="min-w-0 leading-none">
            <span className="block truncate text-[15px] font-semibold tracking-[-0.02em]">
              CareerPilot
            </span>
            <span
              className={`mt-1 block truncate text-[9px] tracking-[0.08em] ${
                solid ? 'text-landing-muted' : 'text-white/55'
              }`}
            >
              大学生职业成长助手
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="主导航">
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(event) => {
                event.preventDefault()
                go(link.id)
              }}
              className={`relative text-[13px] transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 hover:after:scale-x-100 ${
                solid ? 'text-landing-muted hover:text-landing-ink' : 'text-white/75 hover:text-white'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href={hrefFor('/history')}
            className={`hidden items-center gap-1 text-[12px] transition-colors md:inline-flex ${
              solid
                ? 'text-landing-muted hover:text-landing-ink'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <History className="h-3.5 w-3.5" strokeWidth={1.8} />
            历史记录
          </a>
          <a
            href={hrefFor('/analyze')}
            className={`btn h-12 gap-1.5 px-5 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              solid
                ? 'btn-primary text-white focus-visible:ring-action/30 focus-visible:ring-offset-landing-warm'
                : 'btn-soft text-action focus-visible:ring-white/50 focus-visible:ring-offset-landing-navy'
            }`}
          >
            开始体验
            <ArrowUpRight className="btn-arrow h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
            className={`flex h-9 w-9 items-center justify-center rounded-[10px] border transition-colors lg:hidden ${
              solid
                ? 'border-landing-line text-landing-ink hover:bg-white'
                : 'border-white/25 text-white hover:bg-white/10'
            }`}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden border-t border-landing-line bg-landing-warm lg:hidden"
            aria-label="移动端导航"
          >
            <div className="landing-container flex flex-col py-4">
              {LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(event) => {
                    event.preventDefault()
                    go(link.id)
                  }}
                  className="border-b border-landing-line/70 py-3.5 text-[15px] font-medium text-landing-ink last:border-b-0"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={hrefFor('/history')}
                className="border-b border-landing-line/70 py-3.5 text-[15px] text-landing-muted"
              >
                历史记录
              </a>
              <a
                href={hrefFor('/analyze')}
                className="btn btn-primary mt-4 h-12 gap-2 text-[14px] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action/30 focus-visible:ring-offset-2 focus-visible:ring-offset-landing-warm"
              >
                开始体验
                <ArrowUpRight className="btn-arrow h-4 w-4" />
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="absolute inset-x-0 bottom-0 h-px origin-left bg-landing-accent"
        aria-hidden="true"
      />
    </header>
  )
}
