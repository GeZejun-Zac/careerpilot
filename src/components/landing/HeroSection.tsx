import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Check, PlayCircle } from 'lucide-react'
import { AmbientVideo } from './AmbientVideo'
import { hrefFor } from '../../lib/router'
import { scrollToSection } from '../../lib/scroll'

const TRUST = ['无需注册', '本地规则引擎', '数据不出浏览器']

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.2 } },
}

const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] } },
}

export function HeroSection() {
  const reduce = useReducedMotion()
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const videoY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -80])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7, 1], [1, 1, 0.15])

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-landing-navy"
      aria-label="CareerPilot 介绍"
    >
      <motion.div
        style={reduce ? undefined : { y: videoY }}
        className="absolute inset-0 scale-[1.04]"
      >
        <AmbientVideo
          eager
          src=""
          mobileSrc=""
          poster="/videos/portfolio-cover.svg"
          className="h-full w-full"
        />
      </motion.div>

      <div className="absolute inset-0 bg-landing-navy/55" aria-hidden="true" />
      <div
        className="absolute inset-0 bg-gradient-to-r from-landing-navy via-landing-navy/65 to-landing-navy/10"
        aria-hidden="true"
      />
      <div className="landing-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 48% at 72% 34%, rgba(64, 93, 131, 0.2) 0%, rgba(64, 93, 131, 0.09) 42%, rgba(64, 93, 131, 0) 72%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-landing-navy to-transparent"
        aria-hidden="true"
      />

      <motion.div
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
        className="landing-container relative z-10 pb-28 pt-32 sm:pt-36"
      >
        <motion.div
          variants={container}
          initial={reduce ? false : 'hidden'}
          animate="show"
          className="max-w-[780px]"
        >
          <motion.p
            variants={item}
            className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.12em] text-white/70"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-landing-orange" />
            CAREERPILOT · 为第一份实习而生
          </motion.p>

          <motion.h1
            variants={item}
            className="mt-6 text-[clamp(40px,6.4vw,76px)] font-semibold leading-[1.06] tracking-[-0.045em] text-white"
          >
            <span className="block">你的下一站，</span>
            <span className="relative mt-1 inline-block">
              不必靠猜。
              <svg
                viewBox="0 0 320 16"
                fill="none"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-[12px] w-full sm:-bottom-3"
                aria-hidden="true"
              >
                <path
                  d="M4 11C72 4 234 3 316 8"
                  stroke="#FF6A3D"
                  strokeWidth="5"
                  strokeLinecap="round"
                  style={{
                    strokeDasharray: 360,
                    strokeDashoffset: reduce ? 0 : 360,
                    animation: reduce ? undefined : 'underline-draw 0.85s ease-out 1.1s forwards',
                  }}
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-7 max-w-[560px] text-[15px] leading-7 text-white/75 sm:text-[17px] sm:leading-8"
          >
            从一份实习 JD 开始，找到自己的能力差距，规划通往理想岗位的每一步。
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href={hrefFor('/analyze')}
              className="btn btn-soft h-12 gap-2 px-6 text-[14px] text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-landing-navy"
            >
              开始探索
              <ArrowUpRight className="btn-arrow h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => scrollToSection('jd-demo')}
              className="btn h-12 gap-2 border border-white/30 bg-transparent px-6 text-[14px] text-white hover:border-white/50 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-landing-navy"
            >
              <PlayCircle className="h-4 w-4" strokeWidth={1.8} />
              看看如何使用
            </button>
          </motion.div>

          <motion.ul variants={item} className="mt-9 flex flex-wrap gap-x-5 gap-y-2">
            {TRUST.map((label) => (
              <li key={label} className="flex items-center gap-1.5 text-[11px] text-white/55">
                <Check className="h-3 w-3 text-white/70" strokeWidth={2} />
                {label}
              </li>
            ))}
          </motion.ul>
        </motion.div>
      </motion.div>

      <div className="landing-container absolute inset-x-0 bottom-0 z-10">
        <div className="flex items-end justify-between gap-4 border-t border-white/15 py-5">
          <button
            type="button"
            onClick={() => scrollToSection('careers')}
            className="group inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white/55 transition-colors hover:text-white"
          >
            向下探索
            <motion.span
              animate={reduce ? undefined : { y: [0, 4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </motion.span>
          </button>
          <div className="hidden items-center gap-4 text-[9px] uppercase tracking-[0.14em] text-white/35 sm:flex">
            <span>2026 Qoder 高校创造力大赛</span>
            <span className="h-3 w-px bg-white/20" />
            <span>Video · Mixkit Free License</span>
          </div>
        </div>
      </div>
    </section>
  )
}

