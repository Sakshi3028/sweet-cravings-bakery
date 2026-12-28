import { CheckCircle2, Info } from 'lucide-react'
import { useStore } from '../context/StoreContext'

function Toast() {
  const { toast } = useStore()
  if (!toast) return null

  return (
    <div
      className="animate-fade-up fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-linen bg-cocoa-deep px-5 py-3 text-sm font-medium text-white shadow-[var(--shadow-float)]"
      role="status"
      aria-live="polite"
    >
      {toast.tone === 'info' ? (
        <Info className="h-4 w-4 shrink-0 text-blush-strong" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-blush-strong" />
      )}
      <span className="whitespace-nowrap">{toast.message}</span>
    </div>
  )
}

export default Toast
