'use client'

import { useState } from 'react'
import { FileText, Users, Package } from 'lucide-react'
import ConfirmModal from '@/components/ConfirmModal'
import { showToast } from '@/components/Toast'

interface Note {
  id: string
  note: string
  created_at: string
}

interface Props {
  userId: string
  userEmail: string
  isAdmin: boolean
  isDisabled: boolean
  invoiceCount: number
  clientCount: number
  itemCount: number
  notes: Note[]
}

function Toggle({ checked, onChange, disabled = false }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      onClick={() => !disabled && onChange(!checked)}
      style={{
        width: '44px',
        height: '24px',
        borderRadius: '999px',
        border: 'none',
        backgroundColor: checked ? '#1B3A6B' : '#CBD5E1',
        position: 'relative',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background-color 0.2s',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: '3px',
          left: checked ? '23px' : '3px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          backgroundColor: '#fff',
          transition: 'left 0.2s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }}
      />
    </button>
  )
}

function relativeTime(d: string): string {
  const diff = Date.now() - new Date(d).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days === 1) return 'Yesterday'
  return `${days} days ago`
}

export default function UserDetailClient({ userId, userEmail, isAdmin: initialAdmin, isDisabled: initialDisabled, invoiceCount, clientCount, itemCount, notes: initialNotes }: Props) {
  const [isAdmin, setIsAdmin] = useState(initialAdmin)
  const [isDisabled, setIsDisabled] = useState(initialDisabled)
  const [noteText, setNoteText] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [notes, setNotes] = useState(initialNotes)
  const [showAdminConfirm, setShowAdminConfirm] = useState(false)
  const [pendingAdmin, setPendingAdmin] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleDisableToggle(val: boolean) {
    setLoading(true)
    try {
      const endpoint = val ? '/api/users/disable' : '/api/users/enable'
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId }) })
      if (!res.ok) throw new Error()
      setIsDisabled(val)
      showToast('success', val ? 'Account disabled' : 'Account enabled')
    } catch {
      showToast('error', 'Failed to update account status')
    } finally {
      setLoading(false)
    }
  }

  function handleAdminToggle(val: boolean) {
    if (val) {
      setPendingAdmin(true)
      setShowAdminConfirm(true)
    } else {
      confirmAdminToggle(false)
    }
  }

  async function confirmAdminToggle(val: boolean) {
    setLoading(true)
    setShowAdminConfirm(false)
    try {
      const res = await fetch('/api/users/toggle-admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, isAdmin: val }) })
      if (!res.ok) throw new Error()
      setIsAdmin(val)
      showToast('success', val ? 'Admin access granted' : 'Admin access removed')
    } catch {
      showToast('error', 'Failed to update admin access')
    } finally {
      setLoading(false)
      setPendingAdmin(false)
    }
  }

  async function handleSaveNote() {
    if (!noteText.trim()) return
    setSavingNote(true)
    try {
      const res = await fetch('/api/users/save-note', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, note: noteText.trim() }) })
      if (!res.ok) throw new Error()
      const newNote: Note = { id: crypto.randomUUID(), note: noteText.trim(), created_at: new Date().toISOString() }
      setNotes((prev) => [newNote, ...prev])
      setNoteText('')
      showToast('success', 'Note saved')
    } catch {
      showToast('error', 'Failed to save note')
    } finally {
      setSavingNote(false)
    }
  }

  const quickStats = [
    { label: 'Invoices created', value: invoiceCount, icon: FileText },
    { label: 'Clients saved', value: clientCount, icon: Users },
    { label: 'Items saved', value: itemCount, icon: Package },
  ]

  return (
    <>
      {/* Toggle rows */}
      <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '16px', marginTop: '4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <span style={{ fontSize: '13px', color: '#0F172A', fontWeight: 500 }}>Account Disabled</span>
          <Toggle checked={isDisabled} onChange={handleDisableToggle} disabled={loading} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '13px', color: '#0F172A', fontWeight: 500 }}>Admin Access</span>
          <Toggle checked={isAdmin} onChange={handleAdminToggle} disabled={loading} />
        </div>
      </div>

      {/* Quick stats */}
      <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '16px', marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {quickStats.map(({ label, value, icon: Icon }) => (
          <div key={label} style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Icon size={16} color="#1B3A6B" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '12px', color: '#64748B' }}>{label}</div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>{value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Notes */}
      <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '16px', marginTop: '16px' }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>Internal Notes</div>
        <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '10px' }}>Only visible to Centr8 admins</div>
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Add notes about this user..."
          maxLength={200}
          style={{ width: '100%', height: '100px', border: '1px solid #E2E8F0', borderRadius: '4px', padding: '10px', fontSize: '13px', resize: 'none', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', color: '#0F172A' }}
          onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
          onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
        />
        <button
          onClick={handleSaveNote}
          disabled={savingNote || !noteText.trim()}
          style={{ marginTop: '8px', padding: '7px 14px', backgroundColor: '#1B3A6B', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: savingNote || !noteText.trim() ? 'not-allowed' : 'pointer', opacity: savingNote || !noteText.trim() ? 0.6 : 1 }}
        >
          {savingNote ? 'Saving…' : 'Save Note'}
        </button>

        {notes.slice(0, 3).map((n) => (
          <div key={n.id} style={{ marginTop: '10px', padding: '10px', backgroundColor: '#F8F9FC', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', color: '#0F172A', wordBreak: 'break-word' }}>{n.note.slice(0, 200)}</div>
            <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>{relativeTime(n.created_at)}</div>
          </div>
        ))}
      </div>

      {showAdminConfirm && (
        <ConfirmModal
          title="Grant Admin Access"
          description={`Grant admin access to ${userEmail}? They will be able to view all platform data and manage users.`}
          confirmLabel="Grant Access"
          onConfirm={() => confirmAdminToggle(true)}
          onCancel={() => { setShowAdminConfirm(false); setPendingAdmin(false) }}
        />
      )}
    </>
  )
}
