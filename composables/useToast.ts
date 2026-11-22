export type ToastType = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  message: string
  type: ToastType
}

let nextId = 1

export function useToast() {
  const toasts = useState<ToastItem[]>('app_toasts', () => [])

  const remove = (id: number) => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  const show = (message: string, type: ToastType = 'info', durationMs = 3500) => {
    const id = nextId++
    toasts.value.push({ id, message, type })
    if (import.meta.client && durationMs > 0) {
      setTimeout(() => remove(id), durationMs)
    }
    return id
  }

  return {
    toasts,
    show,
    remove,
    success: (msg: string, ms?: number) => show(msg, 'success', ms),
    error: (msg: string, ms?: number) => show(msg, 'error', ms),
    info: (msg: string, ms?: number) => show(msg, 'info', ms)
  }
}
