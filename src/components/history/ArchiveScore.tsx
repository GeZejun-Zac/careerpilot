import { useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { AnimatedNumber } from '../ui/AnimatedNumber'

function scoreStroke(value: number): string {
  if (value >= 60) return '#263B59'
  if (value >= 40) return '#D97706'
  return '#BE123C'
}

export function ArchiveScore({
  value,
  size = 82,
}: {
  value: number
  size?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-30px' })
  const reduce = useReducedMotion()
  const safe = Math.max(0, Math.min(100, Math.round(value)))
  const stroke = 7
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = inView ? circumference - (safe / 100) * circumference : circumference
  const color = scoreStroke(safe)

  return (
    <div ref={ref} className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#EDF0F6"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: reduce ? 'none' : 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="font-mono text-[19px] font-semibold leading-none tabular-nums text-ink">
          {inView ? <AnimatedNumber value={safe} /> : 0}
        </p>
        <p className="mt-1 font-mono text-[7.5px] uppercase tracking-[0.12em] text-steel-500">
          匹配度
        </p>
      </div>
    </div>
  )
}
