import { ArrowUpRight, Check } from 'lucide-react'
import { AmbientVideo } from './AmbientVideo'
import { Reveal } from './Reveal'
import { hrefFor } from '../../lib/router'

interface SceneBandProps {
  src: string
  mobileSrc: string
  poster: string
  eyebrow: string
  title: string
  copy: string
  points: string[]
  cta: string
  align?: 'left' | 'right'
}

function SceneBand({
  src,
  mobileSrc,
  poster,
  eyebrow,
  title,
  copy,
  points,
  cta,
  align = 'left',
}: SceneBandProps) {
  return (
    <div className="relative flex min-h-[540px] items-center overflow-hidden border-t border-white/10">
      <AmbientVideo
        src={src}
        mobileSrc={mobileSrc}
        poster={poster}
        className="absolute inset-0"
      />
      <div
        className={`absolute inset-0 ${
          align === 'left'
            ? 'bg-gradient-to-r from-landing-navy via-landing-navy/60 to-landing-navy/15'
            : 'bg-gradient-to-l from-landing-navy via-landing-navy/60 to-landing-navy/15'
        }`}
        aria-hidden="true"
      />
      <div className="landing-container relative z-10 py-20 sm:py-24">
        <div className={`flex ${align === 'right' ? 'justify-end' : ''}`}>
          <div className="max-w-[520px]">
            <Reveal>
              <p className="landing-eyebrow flex items-center gap-2 text-landing-orange">
                <span className="h-px w-6 bg-landing-orange" />
                {eyebrow}
              </p>
              <h2 className="mt-4 text-[28px] font-semibold leading-[1.18] tracking-[-0.035em] text-white sm:text-[36px]">
                {title}
              </h2>
              <p className="mt-4 text-[13.5px] leading-7 text-white/70">{copy}</p>
              <ul className="mt-6 space-y-2.5">
                {points.map((point) => (
                  <li key={point} className="flex items-center gap-2.5 text-[12px] text-white/80">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border border-white/25">
                      <Check className="h-2.5 w-2.5 text-white" strokeWidth={2.5} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <a
                href={hrefFor('/analyze')}
                className="btn btn-soft mt-8 h-12 gap-2 px-6 text-[13px] text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-landing-navy"
              >
                {cta}
                <ArrowUpRight className="btn-arrow h-3.5 w-3.5" />
              </a>
            </Reveal>
          </div>
        </div>
      </div>
      <p className="absolute bottom-5 right-6 z-10 hidden font-mono text-[8px] uppercase tracking-[0.14em] text-white/30 sm:block">
        Video · Mixkit Free License
      </p>
    </div>
  )
}

export function ScenesSection() {
  return (
    <section id="scenes" className="bg-landing-navy">
      <SceneBand
        src=""
        mobileSrc=""
        poster="/videos/portfolio-cover.svg"
        eyebrow="Learning / 学习与成长"
        title="把焦虑，变成一张可以执行的路线图。"
        copy="每周学什么、先补哪一项、用什么项目检验——学习计划会把这些写清楚，而不是只留一句「加油」。"
        points={['按技能差距排优先级', '精确到周的学习节奏', '每个阶段都有实战项目']}
        cta="生成我的学习路线"
      />
      <SceneBand
        align="right"
        src=""
        mobileSrc=""
        poster="/videos/portfolio-cover.svg"
        eyebrow="Career / 协作与求职"
        title="第一次面试，不该是第一次准备。"
        copy="把自评、差距、项目和表达连成一条线。当面试官问「你做过什么」，你手里有的是作品和复盘，而不是临场编故事。"
        points={['用 JD 校准准备方向', '把项目写进简历', '带着复盘走进面试']}
        cta="从一份 JD 开始"
      />
    </section>
  )
}

