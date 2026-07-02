'use client'

import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

export type ToastType = 'success' | 'error'

export interface ToastData {
  id: string
  type: ToastType
  title: string
  message?: string
}

// Global event bus
export function showToast(type: ToastType, title: string, message?: string) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent('admin-toast', { detail: { id: crypto.randomUUID(), type, title, message } })
  )
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<ToastData[]>([])

  useEffect(() => {
    function handler(e: Event) {
      const toast = (e as CustomEvent).detail as ToastData
      setToasts((prev) => [...prev, toast])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id))
      }, 3000)
    }
    window.addEventListener('admin-toast', handler)
    return () => window.removeEventListener('admin-toast', handler)
  }, [])

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          style={{
            width: '320px',
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            borderLeft: `4px solid ${toast.type === 'success' ? '#10B981' : '#EF4444'}`,
            padding: '16px',
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start',
            animation: 'slideIn 0.2s ease',
          }}
        >
          {toast.type === 'success' ? (
            <CheckCircle size={18} color="#10B981" style={{ flexShrink: 0, marginTop: '1px' }} />
          ) : (
            <XCircle size={18} color="#EF4444" style={{ flexShrink: 0, marginTop: '1px' }} />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A' }}>{toast.title}</div>
            {toast.message && (
              <div style={{ fontSize: '13px', color: '#64748B', marginTop: '2px' }}>{toast.message}</div>
            )}
          </div>
          <button
            onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 0, flexShrink: 0 }}
          >
            <X size={16} />
          </button>
        </div>
      ))}
      <style>{`@keyframes slideIn { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: translateX(0); } }`}</style>
    </div>
  )
}
