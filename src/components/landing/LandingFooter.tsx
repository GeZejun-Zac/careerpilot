import { BrandMark } from '../BrandMark'
import { hrefFor } from '../../lib/router'
import { scrollToSection } from '../../lib/scroll'

const PRODUCT_LINKS = [
  { label: '职业方向', id: 'careers' },
  { label: 'JD 拆解', id: 'jd-demo' },
  { label: '成长路线', id: 'roadmap' },
  { label: '使用场景', id: 'scenes' },
]

export function LandingFooter() {
  return (
    <footer className="border-t border-landing-navy-line bg-landing-navy text-white/70">
      <div className="landing-container py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <a href={hrefFor('/')} className="inline-flex items-center gap-2.5" aria-label="CareerPilot 首页">
              <BrandMark />
              <span className="leading-none">
                <span className="block text-[15px] font-semibold tracking-[-0.02em] text-white">
                  CareerPilot
                </span>
                <span className="mt-1 block text-[9px] tracking-[0.08em] text-white/45">
                  大学生职业成长助手
                </span>
              </span>
            </a>
            <p className="mt-5 max-w-[260px] text-[11.5px] leading-6 text-white/45">
              从校园到第一份 offer，用一份真实的 JD 校准方向，把焦虑拆成每周可以完成的小事。
            </p>
            <p className="mt-5 inline-flex items-center gap-1.5 border border-white/10 px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/45">
              <span className="h-1 w-1 rounded-full bg-landing-orange" />
              Local demo · 无真实大模型调用
            </p>
          </div>

          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">产品</p>
            <ul className="mt-4 space-y-2.5">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(event) => {
                      event.preventDefault()
                      scrollToSection(link.id)
                    }}
                    className="text-[11.5px] text-white/60 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">工作区</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a href={hrefFor('/analyze')} className="text-[11.5px] text-white/60 transition-colors hover:text-white">
                  开始分析
                </a>
              </li>
              <li>
                <a href={hrefFor('/history')} className="text-[11.5px] text-white/60 transition-colors hover:text-white">
                  历史记录
                </a>
              </li>
              <li>
                <a href={hrefFor('/')} className="text-[11.5px] text-white/60 transition-colors hover:text-white">
                  返回首页
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">说明</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="/videos/CREDITS.md"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11.5px] text-white/60 transition-colors hover:text-white"
                >
                  视频素材授权
                </a>
              </li>
              <li className="text-[11.5px] text-white/60">数据仅保存在浏览器</li>
              <li className="text-[11.5px] text-white/60">2026 Qoder 大赛参赛作品</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-landing-navy-line pt-6 text-[9.5px] text-white/30 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 CareerPilot · 2026 Qoder 高校创造力大赛参赛作品</p>
          <p>
            视频素材来自{' '}
            <a
              href="/videos/CREDITS.md"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-white/20 underline-offset-2 hover:text-white/60"
            >
              Mixkit Free License
            </a>
            ，可商用、无需署名
          </p>
        </div>
      </div>
    </footer>
  )
}
