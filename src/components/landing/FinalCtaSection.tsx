import { ArrowUpRight } from 'lucide-react'
import { Reveal } from './Reveal'
import { hrefFor } from '../../lib/router'

export function FinalCtaSection() {
  return (
    <section className="relative overflow-hidden bg-landing-navy py-24 sm:py-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            'linear-gradient(#2A3752 1px, transparent 1px), linear-gradient(90deg, #2A3752 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
        aria-hidden="true"
      />
      <div className="landing-container relative text-center">
        <Reveal>
          <p className="landing-eyebrow text-landing-orange">Ready when you are</p>
          <h2 className="mt-5 text-[36px] font-semibold leading-[1.1] tracking-[-0.04em] text-white sm:text-[54px]">
            别再猜下一站。
          </h2>
          <p className="mx-auto mt-4 max-w-[520px] text-[14px] leading-7 text-landing-navy-muted">
            从一份真实的岗位 JD 开始，用 10 分钟看清差距，拿到属于你的学习路线。
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={hrefFor('/analyze')}
              className="btn btn-soft h-12 gap-2 px-6 text-[14px] text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-landing-navy"
            >
              开始分析我的目标岗位
              <ArrowUpRight className="btn-arrow h-4 w-4" />
            </a>
            <a
              href={hrefFor('/history')}
              className="btn h-12 gap-2 border border-white/30 bg-transparent px-6 text-[14px] text-white hover:border-white/50 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-landing-navy"
            >
              查看历史记录
            </a>
          </div>
          <p className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[10px] text-white/40">
            <span>无需注册</span>
            <span className="hidden h-2.5 w-px bg-white/20 sm:block" />
            <span>本地规则引擎</span>
            <span className="hidden h-2.5 w-px bg-white/20 sm:block" />
            <span>数据不出浏览器</span>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
