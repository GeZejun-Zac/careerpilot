import { ArrowUpRight, Compass, FileText } from 'lucide-react'
import { navigate } from '../../lib/router'
import { Button } from '../ui/Button'

function ArchivePreview() {
  return (
    <svg
      viewBox="0 0 540 380"
      className="relative z-10 mx-auto h-auto w-full max-w-[480px]"
      role="img"
      aria-label="蓝灰色档案夹中露出一份报告，报告上印着一棵小型技能树"
    >
      <defs>
        <linearGradient id="folder-back" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#B9C7D9" />
          <stop offset="100%" stopColor="#8FA2BB" />
        </linearGradient>
        <linearGradient id="folder-front" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0%" stopColor="#4A6485" />
          <stop offset="52%" stopColor="#334D6D" />
          <stop offset="100%" stopColor="#263B59" />
        </linearGradient>
        <linearGradient id="sheet-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EEF3FA" />
          <stop offset="100%" stopColor="#D9E3F0" />
        </linearGradient>
        <radialGradient id="preview-floor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#263B59" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#263B59" stopOpacity="0" />
        </radialGradient>
        <filter id="paper-shadow" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow
            dx="0"
            dy="7"
            stdDeviation="8"
            floodColor="#1D2F49"
            floodOpacity="0.16"
          />
        </filter>
      </defs>

      <ellipse cx="274" cy="336" rx="196" ry="24" fill="url(#preview-floor)" />

      <path
        d="M108 156 h96 l22 20 h222 a12 12 0 0 1 12 12 v118 a14 14 0 0 1 -14 14 H108 a14 14 0 0 1 -14 -14 V170 a14 14 0 0 1 14 -14 Z"
        fill="url(#folder-back)"
        stroke="#7E92AC"
        strokeOpacity="0.38"
      />
      <path
        d="M108 156 h96 l22 20 h38"
        fill="none"
        stroke="#F4F7FC"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />

      <g className="archive-sheet" transform="rotate(4 268 190)">
        <rect
          x="166"
          y="84"
          width="208"
          height="214"
          rx="4"
          fill="url(#sheet-back)"
          stroke="#C4D3E5"
        />
        <rect x="182" y="102" width="58" height="4" rx="1.5" fill="#A9BCD4" />
        <rect x="182" y="112" width="36" height="3" rx="1.5" fill="#C4D3E5" />
      </g>

      <g className="archive-sheet" transform="rotate(-3 265 181)">
        <rect
          x="150"
          y="62"
          width="230"
          height="238"
          rx="5"
          fill="#FFFFFF"
          stroke="#D6DDE8"
          filter="url(#paper-shadow)"
        />
        <rect x="150" y="62" width="230" height="3.5" rx="1.75" fill="#7FAFD9" opacity="0.55" />

        <rect x="168" y="82" width="76" height="5" rx="1.5" fill="#263B59" opacity="0.92" />
        <rect x="168" y="93" width="48" height="3" rx="1.5" fill="#B8C3D4" />
        <circle cx="354" cy="88" r="6.5" fill="#E5EFFA" />
        <path
          d="M351.5 88 l2 2 l3.5 -4"
          fill="none"
          stroke="#5F8FBF"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M168 108 H362" stroke="#E3E6EB" strokeWidth="1" />

        <rect x="168" y="122" width="86" height="18" rx="3" fill="#263B59" />
        <rect x="176" y="128" width="42" height="3" rx="1.5" fill="#FFFFFF" opacity="0.72" />
        <circle cx="244" cy="131" r="2" fill="#7FAFD9" />

        <g
          fill="none"
          stroke="#AEC0D6"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M254 131 H266" pathLength={1} className="archive-connector" />
          <path d="M266 131 V242" pathLength={1} className="archive-connector" />
          <path d="M266 154 H278" pathLength={1} className="archive-connector" />
          <path d="M266 182 H278" pathLength={1} className="archive-connector" />
          <path d="M266 210 H278" pathLength={1} className="archive-connector" />
          <path d="M266 238 H278" pathLength={1} className="archive-connector" />
        </g>

        <circle cx="282" cy="154" r="2.8" fill="#263B59" />
        <rect x="290" y="150.5" width="62" height="7" rx="1.5" fill="#C9DEF4" />
        <rect x="290" y="161" width="38" height="3" rx="1.5" fill="#E9EDF3" />

        <circle cx="282" cy="182" r="2.8" fill="#D99A2B" />
        <rect x="290" y="178.5" width="52" height="7" rx="1.5" fill="#DCE4EF" />
        <rect x="290" y="189" width="30" height="3" rx="1.5" fill="#E9EDF3" />

        <circle cx="282" cy="210" r="2.8" fill="#B8C3D4" />
        <rect x="290" y="206.5" width="70" height="7" rx="1.5" fill="#DCE4EF" />

        <circle cx="282" cy="238" r="2.8" fill="#5F8FBF" />
        <rect x="290" y="234.5" width="46" height="7" rx="1.5" fill="#DCE4EF" />

        <rect x="168" y="268" width="116" height="3" rx="1.5" fill="#EDF1F7" />
        <rect x="168" y="277" width="74" height="3" rx="1.5" fill="#EDF1F7" />
      </g>

      <path
        d="M94 234 h366 a10 10 0 0 1 10 10 v60 a16 16 0 0 1 -16 16 H100 a16 16 0 0 1 -16 -16 v-60 a10 10 0 0 1 10 -10 Z"
        fill="url(#folder-front)"
      />
      <path
        d="M94 238 H460"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.24"
        strokeWidth="1.4"
      />
      <rect x="112" y="252" width="92" height="42" rx="4" fill="#FFFFFF" opacity="0.075" />
      <rect x="124" y="262" width="48" height="4" rx="2" fill="#FFFFFF" opacity="0.38" />
      <rect x="124" y="273" width="32" height="3" rx="1.5" fill="#FFFFFF" opacity="0.2" />
      <rect x="396" y="244" width="36" height="6" rx="3" fill="#7FAFD9" opacity="0.5" />
    </svg>
  )
}

export function ArchiveEmptyState() {
  return (
    <section className="relative mt-5 overflow-hidden rounded-panel border border-line bg-white">
      <div className="grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <div className="relative flex flex-col justify-center px-6 py-9 sm:px-9 lg:py-14">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel-500">
            Career archive
          </p>
          <h2 className="mt-2.5 text-[25px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[30px]">
            从一份目标岗位开始
          </h2>
          <p className="mt-3 max-w-md text-[12px] leading-6 text-ink-muted">
            完成一次真实的岗位拆解、诚实自评与路线生成后，这份报告会自动归档在这里，随时可以回来查看当时的判断依据。
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Button
              onClick={() => navigate('/analyze')}
              icon={<Compass className="h-4 w-4" strokeWidth={1.8} />}
            >
              创建第一份档案
              <ArrowUpRight className="btn-arrow h-3.5 w-3.5" />
            </Button>
            <span className="text-[9px] text-steel-500">无需登录 · 仅存当前浏览器</span>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 font-mono text-[8.5px] text-steel-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-steel-400">01</span> 粘贴 JD
            </span>
            <span className="h-px w-5 bg-line-strong" />
            <span className="inline-flex items-center gap-1.5">
              <span className="text-steel-400">02</span> 诚实自评
            </span>
            <span className="h-px w-5 bg-line-strong" />
            <span className="inline-flex items-center gap-1.5">
              <span className="text-steel-400">03</span> 生成路线
            </span>
          </div>
        </div>

        <div className="archive-stage relative flex min-h-[300px] items-center justify-center overflow-hidden border-t border-line px-4 py-9 sm:px-7 lg:min-h-[400px] lg:border-l lg:border-t-0">
          <span className="absolute left-5 top-5 z-20 inline-flex items-center gap-1.5 rounded-[3px] border border-white/80 bg-white/80 px-2 py-1 text-[9px] font-medium text-steel-600 backdrop-blur-sm sm:left-6 sm:top-6">
            <FileText className="h-3 w-3 text-ice-600" strokeWidth={1.9} />
            报告样式预览
          </span>
          <ArchivePreview />
          <span className="absolute bottom-4 right-5 z-20 font-mono text-[8px] uppercase tracking-[0.12em] text-steel-500">
            Saved locally
          </span>
        </div>
      </div>
    </section>
  )
}
