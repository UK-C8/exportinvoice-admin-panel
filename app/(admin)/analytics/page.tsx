import { adminClient } from '@/lib/supabase/admin'
import AnalyticsCharts, { AnalyticsData } from '@/components/analytics/AnalyticsCharts'

function getDateFrom(range: string): string | null {
  const now = new Date()
  switch (range) {
    case '7d': { const d = new Date(now); d.setDate(d.getDate() - 7); return d.toISOString() }
    case '30d': { const d = new Date(now); d.setDate(d.getDate() - 30); return d.toISOString() }
    case '90d': { const d = new Date(now); d.setDate(d.getDate() - 90); return d.toISOString() }
    default: return null
  }
}

function weekLabel(date: Date): string {
  const d = new Date(date)
  d.setDate(d.getDate() - d.getDay())
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>
}) {
  const { range = '' } = await searchParams
  const dateFrom = getDateFrom(range)

  // Fetch invoices
  let invoiceQuery = adminClient
    .from('invoices')
    .select('id, user_id, created_at, currency, form_state')
    .order('created_at', { ascending: true })
  if (dateFrom) invoiceQuery = invoiceQuery.gte('created_at', dateFrom)
  const { data: invoices } = await invoiceQuery

  // Fetch profiles
  let profilesQuery = adminClient.from('profiles').select('id, email, created_at').order('created_at', { ascending: true })
  if (dateFrom) profilesQuery = profilesQuery.gte('created_at', dateFrom)
  const { data: profiles } = await profilesQuery

  // Fetch waitlist count
  const { count: waitlistCount } = await adminClient.from('waitlist').select('*', { count: 'exact', head: true })

  const emailMap = new Map((profiles ?? []).map((p) => [p.id, p.email]))

  // Docs per day
  const docsByDay: Record<string, number> = {}
  for (const inv of invoices ?? []) {
    const day = inv.created_at.slice(0, 10)
    docsByDay[day] = (docsByDay[day] ?? 0) + 1
  }
  const docsPerDay = Object.entries(docsByDay).map(([date, count]) => ({ date: date.slice(5), count }))

  // Signups per week
  const signupsByWeek: Record<string, number> = {}
  for (const p of profiles ?? []) {
    const wk = weekLabel(new Date(p.created_at))
    signupsByWeek[wk] = (signupsByWeek[wk] ?? 0) + 1
  }
  const signupsPerWeek = Object.entries(signupsByWeek).map(([week, count]) => ({ week, count }))

  // Currency distribution
  const currMap: Record<string, number> = {}
  for (const inv of invoices ?? []) {
    const c = inv.currency ?? 'USD'
    currMap[c] = (currMap[c] ?? 0) + 1
  }
  const currencyDist = Object.entries(currMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)

  // LUT vs IGST
  const routeMap: Record<string, number> = { LUT: 0, 'IGST Paid': 0, Other: 0 }
  for (const inv of invoices ?? []) {
    const fs = inv.form_state as Record<string, unknown> | null
    const route = (fs?.terms as Record<string, string> | null)?.exportRoute ?? ''
    if (route === 'LUT') routeMap['LUT']++
    else if (route === 'IGST_PAID') routeMap['IGST Paid']++
    else routeMap['Other']++
  }
  const exportRoute = Object.entries(routeMap).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }))

  // Top HSN codes
  const hsnMap: Record<string, number> = {}
  for (const inv of invoices ?? []) {
    const fs = inv.form_state as Record<string, unknown> | null
    const lineItems = (fs?.lineItems ?? fs?.line_items ?? []) as Array<Record<string, string>>
    for (const item of lineItems) {
      const hsn = item.hsnSac ?? item.hsn_sac_code ?? ''
      if (hsn) hsnMap[hsn] = (hsnMap[hsn] ?? 0) + 1
    }
  }
  const topHsn = Object.entries(hsnMap)
    .map(([code, count]) => ({ code, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)

  // Top users
  const userDocCount: Record<string, number> = {}
  for (const inv of invoices ?? []) {
    userDocCount[inv.user_id] = (userDocCount[inv.user_id] ?? 0) + 1
  }
  const topUsers = Object.entries(userDocCount)
    .map(([uid, count]) => ({ email: emailMap.get(uid) ?? uid.slice(0, 8), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  const totalDocs = invoices?.length ?? 0
  const totalUsers = profiles?.length ?? 0
  const avgDocsPerUser = totalUsers > 0 ? totalDocs / totalUsers : 0

  const analyticsData: AnalyticsData = {
    docsPerDay,
    signupsPerWeek,
    currencyDist,
    exportRoute,
    topHsn,
    topUsers,
    totalDocs,
    totalUsers,
    totalWaitlist: waitlistCount ?? 0,
    avgDocsPerUser,
    range,
  }

  return (
    <div style={{ padding: '32px' }}>
      <AnalyticsCharts data={analyticsData} />
    </div>
  )
}
