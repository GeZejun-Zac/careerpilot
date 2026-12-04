import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

interface AmbientVideoProps {
  src: string
  mobileSrc?: string
  poster: string
  className?: string
  overlayClassName?: string
  eager?: boolean
}

/**
 * 背景视频：进入视口加载并播放，离开暂停；失败或减少动态时回退到封面。
 * 移动端优先使用低码率版本，控制流量。
 */
export function AmbientVideo({
  src,
  mobileSrc,
  poster,
  className = '',
  overlayClassName = '',
  eager = false,
}: AmbientVideoProps) {
  const reduce = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [source] = useState(() => {
    if (typeof window === 'undefined' || !mobileSrc) return src
    return window.matchMedia('(max-width: 767px)').matches ? mobileSrc : src
  })
  const [shouldLoad, setShouldLoad] = useState(eager)
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const node = wrapRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setActive(entry.isIntersecting)
        if (entry.isIntersecting) setShouldLoad(true)
      },
      { threshold: 0.12, rootMargin: '160px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (active && !reduce && !failed) {
      const promise = video.play()
      if (promise) promise.catch(() => {})
    } else {
      video.pause()
    }
  }, [active, reduce, failed, shouldLoad])

  return (
    <div ref={wrapRef} className={`overflow-hidden ${className}`}>
      <img
        src={poster}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {source && shouldLoad && !reduce && !failed && (
        <video
          ref={videoRef}
          src={source}
          poster={poster}
          muted
          loop
          playsInline
          preload={eager ? 'auto' : 'metadata'}
          disablePictureInPicture
          tabIndex={-1}
          aria-hidden="true"
          onLoadedData={() => setReady(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            ready ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      {overlayClassName && (
        <div className={`absolute inset-0 ${overlayClassName}`} aria-hidden="true" />
      )}
    </div>
  )
}

