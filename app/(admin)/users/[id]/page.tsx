import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { adminClient } from '@/lib/supabase/admin'
import UserDetailClient from '@/components/users/UserDetailClient'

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

const typeStyles: Record<string, { bg: string; color: string; label: string }> = {
  commercial:   { bg: '#EEF2FF', color: '#1B3A6B', label: 'Commercial' },
  proforma:     { bg: '#FEF3C7', color: '#92400E', label: 'Proforma' },
  packing_list: { bg: '#D1FAE5', color: '#065F46', label: 'Packing List' },
}

const invoiceStatusStyles: Record<string, { bg: string; color: string }> = {
  draft:     { bg: '#F1F5F9', color: '#475569' },
  sent:      { bg: '#EEF2FF', color: '#3730A3' },
  approved:  { bg: '#D1FAE5', color: '#065F46' },
  paid:      { bg: '#DCFCE7', color: '#166534' },
  overdue:   { bg: '#FEE2E2', color: '#991B1B' },
  cancelled: { bg: '#F1F5F9', color: '#94A3B8' },
}

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const [
    { data: profile },
    { data: authUserData },
    { data: invoices },
    { count: clientCount },
    { count: itemCount },
    { data: noteLogs },
  ] = await Promise.all([
    adminClient.from('profiles').select('*').eq('id', id).single(),
    adminClient.auth.admin.getUserById(id),
    adminClient.from('invoices').select('id, invoice_number, doc_type, invoice_date, amount, currency, status, created_at').eq('user_id', id).order('created_at', { ascending: false }),
    adminClient.from('clients').select('*', { count: 'exact', head: true }).eq('user_id', id),
    adminClient.from('items').select('*', { count: 'exact', head: true }).eq('user_id', id),
    adminClient.from('admin_logs').select('id, details, created_at').eq('action', 'admin_note').eq('target_user_id', id).order('created_at', { ascending: false }).limit(3),
  ])

  if (!profile) notFound()

  const authUser = authUserData?.user
  const lastSignIn = authUser?.last_sign_in_at ?? null

  const status = profile.disabled
    ? 'disabled'
    : !lastSignIn
    ? 'pending'
    : (Date.now() - new Date(lastSignIn).getTime()) / 86400000 <= 7
    ? 'active'
    : 'inactive'

  const statusStyles: Record<string, { bg: string; color: string }> = {
    active:   { bg: '#D1FAE5', color: '#065F46' },
    inactive: { bg: '#F1F5F9', color: '#475569' },
    pending:  { bg: '#FEF3C7', color: '#92400E' },
    disabled: { bg: '#FEE2E2', color: '#991B1B' },
  }
  const ss = statusStyles[status]

  const initial = (profile.email ?? 'U')[0].toUpperCase()

  const notes = (noteLogs ?? []).map((l) => ({
    id: l.id,
    note: (l.details as { note?: string })?.note ?? '',
    created_at: l.created_at,
  }))

  return (
    <div style={{ padding: '32px' }}>
      {/* Back */}
      <Link
        href="/users"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#475569', fontSize: '14px', fontWeight: 500, textDecoration: 'none', marginBottom: '24px' }}
      >
        <ArrowLeft size={16} /> Back to Users
      </Link>

      <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
        {/* Left column */}
        <div style={{ width: '380px', flexShrink: 0 }}>
          <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '24px' }}>
            {/* Avatar + email */}
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#1B3A6B', color: '#fff', fontSize: '20px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                {initial}
              </div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>{profile.email}</div>
              <div style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>Member since {formatDate(profile.created_at)}</div>
            </div>

            <div style={{ height: '1px', backgroundColor: '#F1F5F9', marginBottom: '16px' }} />

            {/* Info rows */}
            {[
              { label: 'Last Active', value: relativeTime(lastSignIn) },
              { label: 'Total Documents', value: String(invoices?.length ?? 0) },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '12px', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.3px' }}>{label}</span>
                <span style={{ fontSize: '13px', color: '#0F172A', fontWeight: 500 }}>{value}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.3px' }}>Account Status</span>
              <span style={{ backgroundColor: ss.bg, color: ss.color, fontSize: '12px', fontWeight: 500, padding: '2px 10px', borderRadius: '999px' }}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.3px' }}>Admin Access</span>
              <span style={{ backgroundColor: profile.is_admin ? '#FEE2E2' : '#F1F5F9', color: profile.is_admin ? '#991B1B' : '#475569', fontSize: '12px', fontWeight: 500, padding: '2px 10px', borderRadius: '999px' }}>
                {profile.is_admin ? 'Yes' : 'No'}
              </span>
            </div>

            {/* Interactive client section */}
            <UserDetailClient
              userId={id}
              userEmail={profile.email ?? ''}
              isAdmin={profile.is_admin}
              isDisabled={profile.disabled}
              invoiceCount={invoices?.length ?? 0}
              clientCount={clientCount ?? 0}
              itemCount={itemCount ?? 0}
              notes={notes}
            />
          </div>
        </div>

        {/* Right column */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '24px' }}>
            <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>Invoice History</div>
            <div style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '20px', marginTop: '2px' }}>All documents created by this user</div>

            {!invoices || invoices.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '14px', padding: '40px 0' }}>
                This user has not created any invoices yet
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                    {['Invoice No', 'Type', 'Date', 'Amount', 'Currency', 'Status'].map((h) => (
                      <th key={h} style={{ textAlign: 'left', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#64748B', paddingBottom: '10px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv, i) => {
                    const ts = typeStyles[inv.doc_type] ?? typeStyles.commercial
                    const is = invoiceStatusStyles[inv.status] ?? invoiceStatusStyles.draft
                    return (
                      <tr key={inv.id} style={{ borderBottom: i < invoices.length - 1 ? '1px solid #F8F9FC' : 'none', height: '52px' }}>
                        <td style={{ fontSize: '14px', fontWeight: 600, color: '#1B3A6B' }}>{inv.invoice_number || '—'}</td>
                        <td>
                          <span style={{ backgroundColor: ts.bg, color: ts.color, fontSize: '12px', fontWeight: 500, padding: '2px 8px', borderRadius: '999px' }}>{ts.label}</span>
                        </td>
                        <td style={{ fontSize: '13px', color: '#64748B' }}>{formatDate(inv.invoice_date ?? inv.created_at)}</td>
                        <td style={{ fontSize: '13px', color: '#0F172A', textAlign: 'right' }}>{Number(inv.amount).toLocaleString()}</td>
                        <td style={{ fontSize: '13px', color: '#64748B', paddingLeft: '8px' }}>{inv.currency}</td>
                        <td>
                          <span style={{ backgroundColor: is.bg, color: is.color, fontSize: '12px', fontWeight: 500, padding: '2px 8px', borderRadius: '999px' }}>
                            {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
