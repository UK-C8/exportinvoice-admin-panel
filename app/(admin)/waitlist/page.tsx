import { adminClient } from '@/lib/supabase/admin'
import WaitlistClient, { WaitlistRow } from '@/components/waitlist/WaitlistClient'

const PER_PAGE = 25

const FEATURE_CONFIG = [
  { slug: 'e-invoice-irn', label: 'e-Invoice / IRN', color: '#1B3A6B' },
  { slug: 'e-way-bill', label: 'E-Way Bill', color: '#C9922A' },
  { slug: 'tally-export', label: 'Tally Export', color: '#0D9488' },
  { slug: 'zoho-export', label: 'Zoho Export', color: '#7C3AED' },
]

export default async function WaitlistPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; feature?: string; source?: string; page?: string }>
}) {
  const { q = '', feature = '', source = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, parseInt(pageStr, 10) || 1)

  const { data: waitlistRaw } = await adminClient
    .from('waitlist')
    .select('id, email, feature, created_at')
    .order('created_at', { ascending: false })

  const { data: profiles } = await adminClient.from('profiles').select('email')
  const registeredEmails = new Set((profiles ?? []).map((p) => p.email))

  const allMapped: WaitlistRow[] = (waitlistRaw ?? []).map((w) => ({
    id: w.id,
    email: w.email,
    feature: w.feature,
    created_at: w.created_at,
    is_registered: registeredEmails.has(w.email),
  }))

  // Feature stats (from all rows, unfiltered)
  const featureStats = FEATURE_CONFIG.map((fc) => ({
    slug: fc.slug,
    label: fc.label,
    color: fc.color,
    count: allMapped.filter((w) => w.feature === fc.slug).length,
  }))

  // Apply filters
  let filtered = allMapped
  if (q) filtered = filtered.filter((w) => w.email.toLowerCase().includes(q.toLowerCase()))
  if (feature) filtered = filtered.filter((w) => w.feature === feature)
  if (source === 'registered') filtered = filtered.filter((w) => w.is_registered)
  else if (source === 'guest') filtered = filtered.filter((w) => !w.is_registered)

  const total = filtered.length
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <div style={{ padding: '32px' }}>
      <WaitlistClient
        rows={paged}
        allRows={filtered}
        total={total}
        page={page}
        perPage={PER_PAGE}
        search={q}
        feature={feature}
        source={source}
        featureStats={featureStats}
      />
    </div>
  )
}
