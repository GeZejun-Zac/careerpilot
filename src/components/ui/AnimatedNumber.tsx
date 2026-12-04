import { useEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'framer-motion'
import { EASE_OUT, MOTION } from '../../lib/motion'

export function AnimatedNumber({
  value,
  duration = MOTION.count,
  className,
}: {
  value: number
  duration?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(0)
  const current = useRef(0)

  useEffect(() => {
    if (reduce) {
      current.current = value
      setDisplay(value)
      return
    }
    const controls = animate(current.current, value, {
      duration,
      ease: EASE_OUT,
      onUpdate: (latest) => {
        current.current = latest
        setDisplay(Math.round(latest))
      },
    })
    return () => controls.stop()
  }, [value, duration, reduce])

  return <span className={className}>{display}</span>
}
