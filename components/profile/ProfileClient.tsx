'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { showToast } from '@/components/Toast'

interface ActivityRow {
  id: string
  action: string
  target_user_id: string | null
  created_at: string
  details: Record<string, unknown>
}

interface Props {
  activityLogs: ActivityRow[]
}

const ACTION_LABELS: Record<string, string> = {
  disable_user: 'Disabled a user account',
  enable_user: 'Enabled a user account',
  delete_user: 'Deleted a user account',
  toggle_admin: 'Changed admin access',
  admin_note: 'Added an admin note',
  update_compliance_text: 'Updated compliance text',
  update_platform_settings: 'Updated platform settings',
}

function formatDateTime(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function PasswordField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false)
  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#0F172A', marginBottom: '6px' }}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ width: '100%', height: '40px', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0 40px 0 12px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', color: '#0F172A' }}
          onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
          onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 0, display: 'flex', alignItems: 'center' }}
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  )
}

export default function ProfileClient({ activityLogs }: Props) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleChangePassword() {
    setError(null)
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)
    try {
      const supabase = createClient()

      // Re-authenticate with current password first
      const { data: { user } } = await supabase.auth.getUser()
      if (!user?.email) throw new Error('No user found')

      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      })
      if (signInErr) {
        setError('Current password is incorrect')
        return
      }

      const { error: updateErr } = await supabase.auth.updateUser({ password: newPassword })
      if (updateErr) throw updateErr

      showToast('success', 'Password updated successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      showToast('error', 'Failed to update password')
    } finally {
      setLoading(false)
    }
  }

  const passwordMismatch = confirmPassword.length > 0 && newPassword !== confirmPassword

  return (
    <>
      {/* Change Password card */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '24px' }}>
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A', marginBottom: '4px' }}>Change Password</div>
        <div style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '20px' }}>Update your admin account password</div>

        <PasswordField label="Current Password" value={currentPassword} onChange={setCurrentPassword} />
        <PasswordField label="New Password" value={newPassword} onChange={setNewPassword} />
        <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '-10px', marginBottom: '16px' }}>Minimum 8 characters</div>

        <PasswordField label="Confirm New Password" value={confirmPassword} onChange={setConfirmPassword} />
        {passwordMismatch && (
          <div style={{ fontSize: '13px', color: '#EF4444', marginTop: '-10px', marginBottom: '12px' }}>Passwords do not match</div>
        )}

        {error && (
          <div style={{ fontSize: '13px', color: '#EF4444', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '6px', padding: '10px 12px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <button
          onClick={handleChangePassword}
          disabled={loading || passwordMismatch || !currentPassword || !newPassword || !confirmPassword}
          style={{ width: '100%', height: '48px', backgroundColor: '#1B3A6B', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: loading || passwordMismatch || !currentPassword || !newPassword || !confirmPassword ? 'not-allowed' : 'pointer', opacity: loading || !currentPassword || !newPassword || !confirmPassword ? 0.6 : 1, transition: 'opacity 0.15s' }}
        >
          {loading ? 'Updating…' : 'Update Password'}
        </button>
      </div>

      {/* Recent Admin Activity */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '24px', marginTop: '24px' }}>
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A', marginBottom: '4px' }}>Recent Admin Activity</div>
        <div style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '20px' }}>Your last 10 actions in the admin panel</div>

        {activityLogs.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '14px', padding: '32px 0' }}>No activity recorded yet</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                {['Action', 'Target', 'Date and Time'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#64748B', paddingBottom: '10px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activityLogs.map((log, i) => {
                const isUuid = log.target_user_id && /^[0-9a-f-]{36}$/i.test(log.target_user_id)
                const target = log.target_user_id
                  ? isUuid ? log.target_user_id.slice(0, 8) : log.target_user_id
                  : 'Platform'
                return (
                  <tr key={log.id} style={{ borderBottom: i < activityLogs.length - 1 ? '1px solid #F8F9FC' : 'none', height: '48px' }}>
                    <td style={{ fontSize: '14px', color: '#0F172A' }}>{ACTION_LABELS[log.action] ?? log.action}</td>
                    <td style={{ fontSize: '13px', color: '#64748B', fontFamily: 'monospace' }}>{target}</td>
                    <td style={{ fontSize: '13px', color: '#64748B' }}>{formatDateTime(log.created_at)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
