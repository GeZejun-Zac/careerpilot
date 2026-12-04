import brandMark from '../assets/brand-mark.png'

export function BrandMark({
  className = '',
  size = 'md',
}: {
  className?: string
  size?: 'sm' | 'md'
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[5px] bg-landing-navy-soft ring-1 ring-white/10 ${
        size === 'sm' ? 'h-6 w-6' : 'h-8 w-8'
      } ${className}`}
    >
      <img
        src={brandMark}
        alt=""
        draggable={false}
        className={size === 'sm' ? 'h-[18px] w-auto' : 'h-[23px] w-auto'}
      />
    </span>
  )
}
