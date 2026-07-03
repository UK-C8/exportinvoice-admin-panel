import { notFound } from 'next/navigation'
import { ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { adminClient } from '@/lib/supabase/admin'
import ProfileClient from '@/components/profile/ProfileClient'

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function relativeTime(d: string | null): string {
  if (!d) return 'Never'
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

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) notFound()

  const [
    { data: profile },
    { data: authUserData },
    { count: totalActions },
    { data: activityRaw },
  ] = await Promise.all([
    adminClient.from('profiles').select('*').eq('id', user.id).single(),
    adminClient.auth.admin.getUserById(user.id),
    adminClient.from('admin_logs').select('*', { count: 'exact', head: true }).eq('admin_id', user.id),
    adminClient.from('admin_logs')
      .select('id, action, target_user_id, created_at, details')
      .eq('admin_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  if (!profile) notFound()

  const lastSignIn = authUserData?.user?.last_sign_in_at ?? null
  const initial = (profile.email ?? 'A')[0].toUpperCase()

  const activityLogs = (activityRaw ?? []).map((l) => ({
    id: l.id,
    action: l.action,
    target_user_id: l.target_user_id ?? null,
    created_at: l.created_at,
    details: (l.details as Record<string, unknown>) ?? {},
  }))

  return (
    <div style={{ padding: '32px' }}>
      {/* Heading */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0 }}>My Profile</h1>
        <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px', marginBottom: 0 }}>Your admin account details</p>
      </div>

      <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
        {/* Left column */}
        <div style={{ width: '380px', flexShrink: 0 }}>
          <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '24px' }}>
            {/* Avatar */}
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#1B3A6B', color: '#fff', fontSize: '24px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                {initial}
              </div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>{profile.email}</div>
              <div style={{ fontSize: '13px', color: '#94A3B8', marginTop: '4px' }}>Centr8 Admin</div>
              <div style={{ marginTop: '8px' }}>
                <span style={{ display: 'inline-block', backgroundColor: '#C0392B', color: '#fff', fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '999px' }}>
                  ADMIN
                </span>
              </div>
            </div>

            <div style={{ height: '1px', backgroundColor: '#F1F5F9', marginBottom: '16px' }} />

            {/* Info rows */}
            {[
              { label: 'Account Created', value: formatDate(profile.created_at) },
              { label: 'Last Sign In', value: relativeTime(lastSignIn) },
              { label: 'Total Admin Actions', value: String(totalActions ?? 0) },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '12px', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.3px' }}>{label}</span>
                <span style={{ fontSize: '13px', color: '#0F172A', fontWeight: 500 }}>{value}</span>
              </div>
            ))}

            <div style={{ height: '1px', backgroundColor: '#F1F5F9', marginTop: '4px', marginBottom: '16px' }} />

            {/* Admin access confirmation */}
            <div style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '8px', padding: '16px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <ShieldCheck size={20} color="#2D7D4F" style={{ flexShrink: 0, marginTop: '1px' }} />
              <span style={{ fontSize: '13px', color: '#065F46', lineHeight: '1.5' }}>
                You have full admin access to the ExportInvoice Pro platform.
              </span>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <ProfileClient activityLogs={activityLogs} />
        </div>
      </div>
    </div>
  )
}
