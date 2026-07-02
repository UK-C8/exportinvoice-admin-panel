import { adminClient } from '@/lib/supabase/admin'
import StatCard from '@/components/StatCard'

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days === 1) return 'Yesterday'
  return `${days} days ago`
}

function currentMonthLabel(): string {
  return new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

export default async function DashboardPage() {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const [
    { count: totalUsers },
    { count: totalDocs },
    { count: thisMonth },
    { count: waitlistCount },
    { data: recentUsers },
    { data: docTypes },
    { data: activityLogs },
  ] = await Promise.all([
    adminClient.from('profiles').select('*', { count: 'exact', head: true }),
    adminClient.from('invoices').select('*', { count: 'exact', head: true }),
    adminClient
      .from('invoices')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', monthStart),
    adminClient.from('waitlist').select('*', { count: 'exact', head: true }),
    adminClient
      .from('profiles')
      .select('id, email, created_at, updated_at')
      .order('created_at', { ascending: false })
      .limit(10),
    adminClient.from('invoices').select('doc_type'),
    adminClient
      .from('admin_logs')
      .select('id, action, details, created_at, target_user_id')
      .order('created_at', { ascending: false })
      .limit(20),
  ])

  // Invoice counts per user
  const userIds = (recentUsers ?? []).map((u) => u.id)
  const { data: invoiceCounts } = userIds.length
    ? await adminClient
        .from('invoices')
        .select('user_id')
        .in('user_id', userIds)
    : { data: [] }

  const countByUser: Record<string, number> = {}
  for (const inv of invoiceCounts ?? []) {
    countByUser[inv.user_id] = (countByUser[inv.user_id] ?? 0) + 1
  }

  // Doc type breakdown
  const typeLabels: Record<string, string> = {
    commercial: 'Commercial Invoice',
    proforma: 'Proforma Invoice',
    packing_list: 'Packing List',
  }
  const typeColors: Record<string, string> = {
    commercial: '#1B3A6B',
    proforma: '#C9922A',
    packing_list: '#2D7D4F',
  }
  const typeCounts: Record<string, number> = { commercial: 0, proforma: 0, packing_list: 0 }
  for (const row of docTypes ?? []) {
    if (row.doc_type in typeCounts) typeCounts[row.doc_type]++
  }
  const totalDocCount = Object.values(typeCounts).reduce((a, b) => a + b, 0)

  return (
    <div style={{ padding: '32px' }}>
      {/* Heading */}
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
        Dashboard
      </h1>
      <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px', marginBottom: '32px' }}>
        Platform overview for ExportInvoice Pro
      </p>

      {/* Stat Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '24px',
          marginBottom: '32px',
        }}
      >
        <StatCard
          label="Total Users"
          value={totalUsers ?? 0}
          subtext="registered accounts"
          accentColor="#1B3A6B"
        />
        <StatCard
          label="Total Documents"
          value={totalDocs ?? 0}
          subtext="invoices, proformas, packing lists"
          accentColor="#2D7D4F"
        />
        <StatCard
          label="Documents This Month"
          value={thisMonth ?? 0}
          subtext={currentMonthLabel()}
          accentColor="#C9922A"
        />
        <StatCard
          label="Waitlist Signups"
          value={waitlistCount ?? 0}
          subtext="feature requests captured"
          accentColor="#7C3AED"
        />
      </div>

      {/* Two-column row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '60% 40%',
          gap: '24px',
          marginBottom: '24px',
        }}
      >
        {/* Recent Signups */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            border: '1px solid #E2E8F0',
            padding: '24px',
          }}
        >
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>Recent Signups</div>
          <div style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '20px', marginTop: '2px' }}>
            Latest accounts created on the platform
          </div>

          {!recentUsers || recentUsers.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '14px', padding: '32px 0' }}>
              No users yet
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Email', 'Joined', 'Documents', 'Last Active'].map((h) => (
                    <th
                      key={h}
                      style={{
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#64748B',
                        paddingBottom: '12px',
                        borderBottom: '1px solid #F1F5F9',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((user, i) => (
                  <tr key={user.id}>
                    <td
                      style={{
                        fontSize: '14px',
                        color: '#0F172A',
                        padding: '14px 0',
                        maxWidth: '180px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        borderBottom:
                          i < recentUsers.length - 1 ? '1px solid #F8F9FC' : 'none',
                      }}
                    >
                      {user.email ?? '—'}
                    </td>
                    <td
                      style={{
                        fontSize: '13px',
                        color: '#64748B',
                        padding: '14px 0',
                        borderBottom:
                          i < recentUsers.length - 1 ? '1px solid #F8F9FC' : 'none',
                      }}
                    >
                      {formatDate(user.created_at)}
                    </td>
                    <td
                      style={{
                        padding: '14px 0',
                        borderBottom:
                          i < recentUsers.length - 1 ? '1px solid #F8F9FC' : 'none',
                      }}
                    >
                      <span
                        style={{
                          backgroundColor: '#1B3A6B',
                          color: '#ffffff',
                          fontSize: '12px',
                          fontWeight: 600,
                          padding: '2px 10px',
                          borderRadius: '999px',
                        }}
                      >
                        {countByUser[user.id] ?? 0}
                      </span>
                    </td>
                    <td
                      style={{
                        fontSize: '13px',
                        color: '#64748B',
                        padding: '14px 0',
                        borderBottom:
                          i < recentUsers.length - 1 ? '1px solid #F8F9FC' : 'none',
                      }}
                    >
                      {relativeTime(user.updated_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Doc Breakdown */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            border: '1px solid #E2E8F0',
            padding: '24px',
          }}
        >
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A', marginBottom: '20px' }}>
            Documents by Type
          </div>

          {Object.entries(typeCounts).map(([type, count]) => {
            const pct = totalDocCount > 0 ? Math.round((count / totalDocCount) * 100) : 0
            return (
              <div key={type} style={{ marginBottom: '20px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '6px',
                  }}
                >
                  <span style={{ fontSize: '13px', fontWeight: 500, color: '#0F172A' }}>
                    {typeLabels[type]}
                  </span>
                  <span style={{ fontSize: '13px', color: '#64748B' }}>
                    {count} ({pct}%)
                  </span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: '6px',
                    backgroundColor: '#F1F5F9',
                    borderRadius: '999px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      backgroundColor: typeColors[type],
                      borderRadius: '999px',
                      transition: 'width 0.6s ease',
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #E2E8F0',
          padding: '24px',
        }}
      >
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>
          Recent Platform Activity
        </div>
        <div style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '20px', marginTop: '2px' }}>
          Last 20 actions logged by admins
        </div>

        {!activityLogs || activityLogs.length === 0 ? (
          <div
            style={{ textAlign: 'center', color: '#94A3B8', fontSize: '14px', padding: '32px 0' }}
          >
            No admin activity recorded yet
          </div>
        ) : (
          activityLogs.map((log, i) => (
            <div
              key={log.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                height: '48px',
                borderBottom:
                  i < activityLogs.length - 1 ? '1px solid #F8F9FC' : 'none',
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#EFF6FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: '14px',
                }}
              >
                🔧
              </div>
              <div style={{ flex: 1, fontSize: '14px', color: '#0F172A' }}>
                {log.action}
                {log.details && Object.keys(log.details).length > 0
                  ? ` — ${JSON.stringify(log.details)}`
                  : ''}
              </div>
              <div style={{ fontSize: '13px', color: '#94A3B8', flexShrink: 0 }}>
                {relativeTime(log.created_at)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
