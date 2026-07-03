'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Search, Download, Eye, UserX, UserCheck, Trash2, MoreHorizontal, Users } from 'lucide-react'
import Link from 'next/link'
import ConfirmModal from '@/components/ConfirmModal'
import { showToast } from '@/components/Toast'

export interface UserRow {
  id: string
  email: string | null
  is_admin: boolean
  disabled: boolean
  created_at: string
  updated_at: string
  last_sign_in_at: string | null
  invoice_count: number
}

interface Props {
  users: UserRow[]
  total: number
  page: number
  perPage: number
  search: string
  status: string
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function relativeTime(d: string | null): string {
  if (!d) return 'Never'
  const diff = Date.now() - new Date(d).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Today'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return hrs === 0 ? 'Today' : `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`
  return formatDate(d)
}

function getUserStatus(user: UserRow): 'active' | 'inactive' | 'pending' | 'disabled' {
  if (user.disabled) return 'disabled'
  if (!user.last_sign_in_at) return 'pending'
  const days = (Date.now() - new Date(user.last_sign_in_at).getTime()) / 86400000
  return days <= 7 ? 'active' : 'inactive'
}

function StatusBadge({ status }: { status: ReturnType<typeof getUserStatus> }) {
  const styles: Record<string, { bg: string; color: string; label: string }> = {
    active:   { bg: '#D1FAE5', color: '#065F46', label: 'Active' },
    inactive: { bg: '#F1F5F9', color: '#475569', label: 'Inactive' },
    pending:  { bg: '#FEF3C7', color: '#92400E', label: 'Pending' },
    disabled: { bg: '#FEE2E2', color: '#991B1B', label: 'Disabled' },
  }
  const s = styles[status]
  return (
    <span style={{ backgroundColor: s.bg, color: s.color, fontSize: '12px', fontWeight: 500, padding: '3px 10px', borderRadius: '999px' }}>
      {s.label}
    </span>
  )
}

function ActionsMenu({ user, onAction }: { user: UserRow; onAction: (action: string, userId: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{ width: '32px', height: '32px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B' }}
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <div style={{ position: 'absolute', right: 0, top: '36px', backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', minWidth: '160px', zIndex: 30, overflow: 'hidden' }}>
          <Link
            href={`/users/${user.id}`}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', fontSize: '13px', color: '#0F172A', textDecoration: 'none' }}
            onClick={() => setOpen(false)}
          >
            <Eye size={14} /> View Detail
          </Link>
          <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '2px 0' }} />
          {!user.disabled ? (
            <button
              onClick={() => { onAction('disable', user.id); setOpen(false) }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', fontSize: '13px', color: '#475569', background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}
            >
              <UserX size={14} /> Disable Account
            </button>
          ) : (
            <button
              onClick={() => { onAction('enable', user.id); setOpen(false) }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', fontSize: '13px', color: '#475569', background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}
            >
              <UserCheck size={14} /> Enable Account
            </button>
          )}
          <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '2px 0' }} />
          <button
            onClick={() => { onAction('delete', user.id); setOpen(false) }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', fontSize: '13px', color: '#DC2626', background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}
          >
            <Trash2 size={14} /> Delete Account
          </button>
        </div>
      )}
    </div>
  )
}

export default function UsersTableClient({ users: initialUsers, total, page, perPage, search: initialSearch, status: initialStatus }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [users, setUsers] = useState(initialUsers)
  const [searchVal, setSearchVal] = useState(initialSearch)
  const [confirmAction, setConfirmAction] = useState<{ action: string; userId: string } | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sync users when server re-renders
  useEffect(() => { setUsers(initialUsers) }, [initialUsers])

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  function handleSearch(val: string) {
    setSearchVal(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => updateParam('q', val), 300)
  }

  function handleStatusChange(val: string) {
    updateParam('status', val === 'all' ? '' : val)
  }

  function handlePageChange(newPage: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(newPage))
    router.push(`${pathname}?${params.toString()}`)
  }

  function handleExportCSV() {
    const rows = [
      ['Email', 'Joined', 'Last Active', 'Documents', 'Status', 'Admin', 'Disabled'],
      ...users.map((u) => [
        u.email ?? '',
        formatDate(u.created_at),
        relativeTime(u.last_sign_in_at),
        String(u.invoice_count),
        getUserStatus(u),
        u.is_admin ? 'Yes' : 'No',
        u.disabled ? 'Yes' : 'No',
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `users-export-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function executeAction(action: string, userId: string) {
    setActionLoading(true)
    try {
      const endpoint = action === 'disable' ? '/api/users/disable'
        : action === 'enable' ? '/api/users/enable'
        : '/api/users/delete'

      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId }) })
      if (!res.ok) throw new Error('Request failed')

      if (action === 'delete') {
        setUsers((prev) => prev.filter((u) => u.id !== userId))
        showToast('success', 'Account deleted')
      } else if (action === 'disable') {
        setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, disabled: true } : u))
        showToast('success', 'Account disabled')
      } else {
        setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, disabled: false } : u))
        showToast('success', 'Account enabled')
      }
    } catch {
      showToast('error', 'Action failed', 'Please try again')
    } finally {
      setActionLoading(false)
      setConfirmAction(null)
    }
  }

  function handleAction(action: string, userId: string) {
    if (action === 'delete') {
      setConfirmAction({ action, userId })
    } else {
      executeAction(action, userId)
    }
  }

  const totalPages = Math.ceil(total / perPage)
  const start = (page - 1) * perPage + 1
  const end = Math.min(page * perPage, total)

  return (
    <>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0 }}>Users</h1>
          <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px', marginBottom: 0 }}>All registered accounts on the platform</p>
        </div>
        <button
          onClick={handleExportCSV}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#fff', color: '#475569', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Search and filter bar */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input
              value={searchVal}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by email address"
              style={{ width: '100%', height: '40px', border: '1px solid #E2E8F0', borderRadius: '6px', paddingLeft: '36px', paddingRight: '12px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', color: '#0F172A' }}
              onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
              onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
            />
          </div>
          <select
            defaultValue={initialStatus || 'all'}
            onChange={(e) => handleStatusChange(e.target.value)}
            style={{ width: '160px', height: '40px', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0 12px', fontSize: '14px', color: '#0F172A', background: '#fff', outline: 'none', cursor: 'pointer' }}
          >
            <option value="all">All Users</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Never Logged In</option>
          </select>
        </div>
        <div style={{ fontSize: '13px', color: '#64748B', marginTop: '10px' }}>
          Showing {total === 0 ? 0 : start}–{end} of {total} users
        </div>
      </div>

      {/* Table */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'visible' }}>
        {users.length === 0 ? (
          <div style={{ padding: '120px 0', textAlign: 'center' }}>
            <Users size={48} color="#E2E8F0" style={{ marginBottom: '12px' }} />
            <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>No users found</div>
            <div style={{ fontSize: '14px', color: '#94A3B8', marginTop: '4px' }}>Try adjusting your search or filters</div>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8F9FC', borderBottom: '2px solid #E2E8F0' }}>
                {['Email', 'Joined', 'Last Active', 'Documents', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#64748B', padding: '12px 16px' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user, i) => {
                const status = getUserStatus(user)
                const initial = (user.email ?? 'U')[0].toUpperCase()
                return (
                  <tr
                    key={user.id}
                    style={{ borderBottom: i < users.length - 1 ? '1px solid #F8F9FC' : 'none', height: '60px' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAFAFA')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td style={{ padding: '0 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#1B3A6B', color: '#fff', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {initial}
                        </div>
                        <span style={{ fontSize: '14px', color: '#0F172A', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {user.email ?? '—'}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '0 16px', fontSize: '13px', color: '#64748B' }}>{formatDate(user.created_at)}</td>
                    <td style={{ padding: '0 16px', fontSize: '13px', color: user.last_sign_in_at ? '#64748B' : '#94A3B8', fontStyle: user.last_sign_in_at ? 'normal' : 'italic' }}>
                      {relativeTime(user.last_sign_in_at)}
                    </td>
                    <td style={{ padding: '0 16px' }}>
                      <span style={{ backgroundColor: user.invoice_count > 0 ? '#EEF2FF' : '#F8F9FC', color: user.invoice_count > 0 ? '#1B3A6B' : '#94A3B8', fontSize: '12px', fontWeight: 600, padding: '3px 10px', borderRadius: '999px' }}>
                        {user.invoice_count}
                      </span>
                    </td>
                    <td style={{ padding: '0 16px' }}><StatusBadge status={status} /></td>
                    <td style={{ padding: '0 16px' }}>
                      <ActionsMenu user={user} onAction={handleAction} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {total > perPage && (
          <div style={{ padding: '16px', borderTop: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', color: '#64748B' }}>Showing {start}–{end} of {total} users</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#fff', color: page <= 1 ? '#CBD5E1' : '#475569', fontSize: '13px', cursor: page <= 1 ? 'default' : 'pointer' }}
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
                style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#fff', color: page >= totalPages ? '#CBD5E1' : '#475569', fontSize: '13px', cursor: page >= totalPages ? 'default' : 'pointer' }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirm modal */}
      {confirmAction && (
        <ConfirmModal
          title="Delete Account"
          description="Are you sure you want to delete this account? This will permanently remove all their data including invoices, clients, and items. This cannot be undone."
          confirmLabel="Delete"
          loading={actionLoading}
          onConfirm={() => executeAction(confirmAction.action, confirmAction.userId)}
          onCancel={() => setConfirmAction(null)}
        />
      )}
    </>
  )
}
