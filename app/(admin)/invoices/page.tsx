import { adminClient } from '@/lib/supabase/admin'
import InvoicesClient, { InvoiceRow } from '@/components/invoices/InvoicesClient'

const PER_PAGE = 25

function getDateFrom(range: string): string | null {
  const now = new Date()
  switch (range) {
    case 'today': { const d = new Date(now); d.setHours(0,0,0,0); return d.toISOString() }
    case 'week': { const d = new Date(now); d.setDate(d.getDate() - d.getDay()); d.setHours(0,0,0,0); return d.toISOString() }
    case 'month': return new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    case '30d': { const d = new Date(now); d.setDate(d.getDate() - 30); return d.toISOString() }
    case '90d': { const d = new Date(now); d.setDate(d.getDate() - 90); return d.toISOString() }
    default: return null
  }
}

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; status?: string; currency?: string; dateRange?: string; page?: string }>
}) {
  const { q = '', type = '', status = '', currency = '', dateRange = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, parseInt(pageStr, 10) || 1)

  let query = adminClient
    .from('invoices')
    .select('id, invoice_number, user_id, client_name, invoice_date, doc_type, amount, currency, status, created_at')
    .order('created_at', { ascending: false })

  if (type) query = query.eq('doc_type', type)
  if (status) query = query.eq('status', status)
  if (currency) query = query.eq('currency', currency)

  const dateFrom = getDateFrom(dateRange)
  if (dateFrom) query = query.gte('created_at', dateFrom)

  const { data: allRaw } = await query

  const { data: profiles } = await adminClient.from('profiles').select('id, email')
  const emailMap = new Map((profiles ?? []).map((p) => [p.id, p.email]))

  let filtered = (allRaw ?? []).filter((inv) => {
    if (!q) return true
    const lower = q.toLowerCase()
    return (
      (inv.invoice_number ?? '').toLowerCase().includes(lower) ||
      (inv.client_name ?? '').toLowerCase().includes(lower)
    )
  })

  const allInvoices: InvoiceRow[] = filtered.map((inv) => ({
    id: inv.id,
    invoice_number: inv.invoice_number ?? '',
    user_id: inv.user_id,
    user_email: emailMap.get(inv.user_id) ?? null,
    client_name: inv.client_name ?? '',
    invoice_date: inv.invoice_date ?? '',
    doc_type: inv.doc_type ?? 'commercial',
    amount: inv.amount ?? 0,
    currency: inv.currency ?? 'USD',
    status: inv.status ?? 'draft',
    created_at: inv.created_at,
  }))

  const total = allInvoices.length
  const paged = allInvoices.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <div style={{ padding: '32px' }}>
      <InvoicesClient
        invoices={paged}
        allInvoices={allInvoices}
        total={total}
        page={page}
        perPage={PER_PAGE}
        search={q}
        docType={type}
        status={status}
        currency={currency}
        dateRange={dateRange}
      />
    </div>
  )
}
