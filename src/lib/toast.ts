export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastItem {
  id: string
  title: string
  description?: string
  variant: ToastVariant
}

type ToastListener = (toasts: readonly ToastItem[]) => void

let toastsState: readonly ToastItem[] = []
export const listeners = new Set<ToastListener>()

function notifyListeners() {
  for (const listener of listeners) {
    listener(toastsState)
  }
}

export function dismissToast(id: string) {
  toastsState = toastsState.filter((item) => item.id !== id)
  notifyListeners()
}

function addToast(variant: ToastVariant, title: string, description?: string, durationMs = 4500) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const nextToast: ToastItem = { id, title, description, variant }
  toastsState = [...toastsState, nextToast]
  notifyListeners()

  if (durationMs > 0 && typeof window !== 'undefined') {
    window.setTimeout(() => {
      dismissToast(id)
    }, durationMs)
  }

  return id
}

export const toast = {
  success: (title: string, description?: string) =>
    addToast('success', title, description),
  error: (title: string, description?: string) =>
    addToast('error', title, description, 5500),
  info: (title: string, description?: string) =>
    addToast('info', title, description),
}

export const getToasts = () => toastsState
export function subscribeToToasts(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
const emptyToasts: readonly ToastItem[] = []
export const getServerToasts = () => emptyToasts
