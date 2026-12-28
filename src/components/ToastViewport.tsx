import { createPortal } from 'react-dom'
import { AlertCircle, CircleCheck, Sparkles, X } from 'lucide-react'
import { useCarry } from '../context/CarryContext'

export function ToastViewport() {
  const { toast, dismissToast } = useCarry()

  if (!toast) return null

  const Icon =
    toast.tone === 'success'
      ? CircleCheck
      : toast.tone === 'error'
        ? AlertCircle
        : Sparkles

  return createPortal(
    <div className="toast-stack" role="status" aria-live="polite">
      <div key={toast.id} className={`toast toast--${toast.tone}`}>
        <Icon size={18} aria-hidden="true" />
        <p>{toast.message}</p>
        <button
          type="button"
          className="toast-close"
          onClick={dismissToast}
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      </div>
    </div>,
    document.body,
  )
}
