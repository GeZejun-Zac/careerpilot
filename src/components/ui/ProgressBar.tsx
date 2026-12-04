import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { EASE_OUT } from '../../lib/motion'

interface ProgressBarProps {
  value: number
  height?: number
  className?: string
  trackClassName?: string
  fillClassName?: string
  marker?: number
  markerTitle?: string
  animateOnView?: boolean
}

export function ProgressBar({
  value,
  height = 3,
  className = '',
  trackClassName = 'bg-canvas-deep',
  fillClassName = 'bg-brand-500',
  marker,
  markerTitle,
  animateOnView = true,
}: ProgressBarProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const clamped = Math.max(0, Math.min(100, value))
  const active = animateOnView ? inView : true

  return (
    <div ref={ref} className={`relative w-full ${className}`} style={{ height }}>
      <div className={`h-full w-full overflow-hidden ${trackClassName}`}>
        <motion.div
          className={`h-full ${fillClassName}`}
          initial={reduce ? false : { width: 0 }}
          animate={{ width: active ? `${clamped}%` : '0%' }}
          transition={{ duration: reduce ? 0 : 0.7, ease: EASE_OUT }}
        />
      </div>
      {marker !== undefined && (
        <span
          className="absolute -top-[3px] h-[9px] w-px bg-ink/60"
          style={{ left: `${Math.max(0, Math.min(100, marker))}%` }}
          title={markerTitle ?? `目标等级 ${marker}`}
        />
      )}
    </div>
  )
}
