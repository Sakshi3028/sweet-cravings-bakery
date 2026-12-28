import { AlertTriangle, Loader2, X } from 'lucide-react'

function ConfirmDialog({
  open,
  title = 'Confirm Action',
  description = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        className="absolute inset-0 bg-cocoa-deep/45 backdrop-blur-[2px]"
        onClick={loading ? undefined : onCancel}
      />

      <div className="animate-fade-up relative z-10 w-full max-w-md rounded-3xl border border-linen bg-white p-7 shadow-2xl">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          aria-label="Close dialog"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-cocoa-muted transition hover:bg-blush hover:text-cocoa disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-rose-dark">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <h2 id="confirm-dialog-title" className="font-display text-2xl font-bold text-cocoa">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-cocoa-muted">{description}</p>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-full border border-linen bg-cream px-5 py-2.5 text-xs font-semibold text-cocoa transition hover:bg-blush/50 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-rose-dark px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-rose disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
