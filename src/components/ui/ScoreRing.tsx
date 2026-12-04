interface ScoreRingProps {
  value: number
  size?: number
  stroke?: number
  light?: boolean
  label?: string
}

export function ScoreRing({
  value,
  size = 116,
  stroke = 10,
  light = false,
  label = '准备度',
}: ScoreRingProps) {
  const safeValue = Math.max(0, Math.min(100, Math.round(value)))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (safeValue / 100) * circumference

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={light ? 'rgba(255,255,255,0.22)' : '#ECEEF2'}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={light ? '#FFFFFF' : '#405FE8'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`text-2xl font-semibold tabular-nums ${light ? 'text-white' : 'text-ink'}`}
        >
          {safeValue}
          <span className={`text-sm font-medium ${light ? 'text-white/70' : 'text-steel-400'}`}>%</span>
        </span>
        <span className={`text-[11px] ${light ? 'text-white/65' : 'text-steel-400'}`}>{label}</span>
      </div>
    </div>
  )
}
