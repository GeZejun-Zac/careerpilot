import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'

type Tone = 'success' | 'info' | 'error'

interface ToastItem {
  id: number
  message: string
  tone: Tone
}

interface ToastContextValue {
  showToast: (message: string, tone?: Tone) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const TONE_ICON = {
  success: <CheckCircle2 className="h-3.5 w-3.5 text-brand-300" />,
  info: <Info className="h-3.5 w-3.5 text-steel-300" />,
  error: <AlertCircle className="h-3.5 w-3.5 text-rose-300" />,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const counter = useRef(0)

  const showToast = useCallback((message: string, tone: Tone = 'success') => {
    counter.current += 1
    const id = counter.current
    setItems((prev) => [...prev.slice(-2), { id, message, tone }])
    window.setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id))
    }, 2800)
  }, [])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="animate-fade-up flex items-center gap-2.5 rounded-control border border-white/10 bg-sidebar px-3.5 py-2.5 text-[12px] text-sidebar-ink shadow-pop"
          >
            {TONE_ICON[item.tone]}
            <span>{item.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast 必须在 ToastProvider 内使用')
  }
  return context
}
