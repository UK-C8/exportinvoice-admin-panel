'use client'

import { useState, useRef } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Search, Download, FileText } from 'lucide-react'
import Link from 'next/link'

export interface InvoiceRow {
  id: string
  invoice_number: string
  user_id: string
  user_email: string | null
  client_name: string
  invoice_date: string
  doc_type: string
  amount: number
  currency: string
  status: string
  created_at: string
}

interface Props {
  invoices: InvoiceRow[]
  allInvoices: InvoiceRow[]
  total: number
  page: number
  perPage: number
  search: string
  docType: string
  status: string
  currency: string
  dateRange: string
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

const docTypeStyles: Record<string, { bg: string; color: string; label: string }> = {
  commercial:   { bg: '#EEF2FF', color: '#1B3A6B', label: 'Commercial' },
  proforma:     { bg: '#FDF3E3', color: '#C9922A', label: 'Proforma' },
  packing_list: { bg: '#D1FAE5', color: '#065F46', label: 'Packing List' },
}

const statusStyles: Record<string, { bg: string; color: string; label: string }> = {
  draft:     { bg: '#F1F5F9', color: '#475569', label: 'Draft' },
  sent:      { bg: '#EEF2FF', color: '#3730A3', label: 'Sent' },
  approved:  { bg: '#D1FAE5', color: '#065F46', label: 'Client Approved' },
  paid:      { bg: '#DCFCE7', color: '#166534', label: 'Payment Received' },
  overdue:   { bg: '#FEE2E2', color: '#991B1B', label: 'Overdue' },
  cancelled: { bg: '#F1F5F9', color: '#94A3B8', label: 'Cancelled' },
}

export default function InvoicesClient({ invoices, allInvoices, total, page, perPage, search: initSearch, docType: initType, status: initStatus, currency: initCurrency, dateRange: initDateRange }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [searchVal, setSearchVal] = useState(initSearch)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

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

  function handleExportCSV() {
    const rows = [
      ['Invoice No', 'User Email', 'Client', 'Date', 'Document Type', 'Amount', 'Currency', 'Status'],
      ...allInvoices.map((inv) => [
        inv.invoice_number,
        inv.user_email ?? '',
        inv.client_name,
        formatDate(inv.invoice_date || inv.created_at),
        docTypeStyles[inv.doc_type]?.label ?? inv.doc_type,
        String(inv.amount),
        inv.currency,
        statusStyles[inv.status]?.label ?? inv.status,
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `invoices-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  const totalPages = Math.ceil(total / perPage)
  const start = total === 0 ? 0 : (page - 1) * perPage + 1
  const end = Math.min(page * perPage, total)

  function handlePageChange(p: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(p))
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0 }}>All Invoices</h1>
          <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px', marginBottom: 0 }}>Every document generated across all user accounts</p>
        </div>
        <button onClick={handleExportCSV} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#fff', color: '#475569', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input
              value={searchVal}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by invoice number or client name"
              style={{ width: '100%', height: '40px', border: '1px solid #E2E8F0', borderRadius: '6px', paddingLeft: '36px', paddingRight: '12px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', color: '#0F172A' }}
              onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
              onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
            />
          </div>
          {[
            { key: 'type', width: '150px', init: initType, options: [['', 'All Types'], ['commercial', 'Commercial Invoice'], ['proforma', 'Proforma Invoice'], ['packing_list', 'Packing List']] },
            { key: 'status', width: '155px', init: initStatus, options: [['', 'All Status'], ['draft', 'Draft'], ['sent', 'Sent'], ['approved', 'Client Approved'], ['paid', 'Payment Received'], ['overdue', 'Overdue'], ['cancelled', 'Cancelled']] },
            { key: 'currency', width: '130px', init: initCurrency, options: [['', 'All Currencies'], ['USD', 'USD'], ['GBP', 'GBP'], ['AED', 'AED']] },
            { key: 'dateRange', width: '150px', init: initDateRange, options: [['', 'All Time'], ['today', 'Today'], ['week', 'This Week'], ['month', 'This Month'], ['30d', 'Last 30 Days'], ['90d', 'Last 90 Days']] },
          ].map(({ key, width, init, options }) => (
            <select key={key} defaultValue={init} onChange={(e) => updateParam(key, e.target.value)} style={{ width, height: '40px', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0 12px', fontSize: '14px', color: '#0F172A', background: '#fff', outline: 'none', cursor: 'pointer' }}>
              {options.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
            </select>
          ))}
        </div>
        <div style={{ fontSize: '13px', color: '#64748B', marginTop: '10px' }}>
          Showing {start}–{end} of {total} invoices
        </div>
      </div>

      {/* Table */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'visible' }}>
        {invoices.length === 0 ? (
          <div style={{ padding: '80px 0', textAlign: 'center' }}>
            <FileText size={48} color="#E2E8F0" style={{ marginBottom: '12px' }} />
            <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>No invoices found</div>
            <div style={{ fontSize: '14px', color: '#94A3B8', marginTop: '4px' }}>Try adjusting your filters</div>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8F9FC', borderBottom: '2px solid #E2E8F0' }}>
                {['Invoice No', 'User', 'Client', 'Date', 'Type', 'Amount', 'Currency', 'Status'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#64748B', padding: '12px 16px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv, i) => {
                const dt = docTypeStyles[inv.doc_type] ?? docTypeStyles.commercial
                const st = statusStyles[inv.status] ?? statusStyles.draft
                return (
                  <tr key={inv.id} style={{ height: '56px', borderBottom: i < invoices.length - 1 ? '1px solid #F8F9FC' : 'none' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAFAFA')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td style={{ padding: '0 16px', fontSize: '14px', fontWeight: 600, color: '#1B3A6B' }}>{inv.invoice_number || '—'}</td>
                    <td style={{ padding: '0 16px', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <Link href={`/users/${inv.user_id}`} style={{ fontSize: '13px', color: '#64748B', textDecoration: 'none' }}
                        onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                        onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                      >{inv.user_email ?? inv.user_id.slice(0, 8)}</Link>
                    </td>
                    <td style={{ padding: '0 16px', fontSize: '14px', color: '#0F172A' }}>{inv.client_name || '—'}</td>
                    <td style={{ padding: '0 16px', fontSize: '13px', color: '#64748B' }}>{formatDate(inv.invoice_date || inv.created_at)}</td>
                    <td style={{ padding: '0 16px' }}>
                      <span style={{ backgroundColor: dt.bg, color: dt.color, fontSize: '12px', fontWeight: 500, padding: '3px 8px', borderRadius: '999px' }}>{dt.label}</span>
                    </td>
                    <td style={{ padding: '0 16px', fontSize: '14px', color: '#0F172A', textAlign: 'right' }}>
                      {Number(inv.amount).toLocaleString()}
                    </td>
                    <td style={{ padding: '0 16px', fontSize: '13px', color: '#64748B' }}>{inv.currency}</td>
                    <td style={{ padding: '0 16px' }}>
                      <span style={{ backgroundColor: st.bg, color: st.color, fontSize: '12px', fontWeight: 500, padding: '3px 8px', borderRadius: '999px' }}>{st.label}</span>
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
            <span style={{ fontSize: '13px', color: '#64748B' }}>Showing {start}–{end} of {total} invoices</span>
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              <button onClick={() => handlePageChange(page - 1)} disabled={page <= 1} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#fff', color: page <= 1 ? '#CBD5E1' : '#475569', fontSize: '13px', cursor: page <= 1 ? 'default' : 'pointer' }}>Previous</button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, idx) => idx + 1).map((p) => (
                <button key={p} onClick={() => handlePageChange(p)} style={{ width: '32px', height: '32px', borderRadius: '6px', border: '1px solid #E2E8F0', background: p === page ? '#1B3A6B' : '#fff', color: p === page ? '#fff' : '#475569', fontSize: '13px', cursor: 'pointer' }}>{p}</button>
              ))}
              <button onClick={() => handlePageChange(page + 1)} disabled={page >= totalPages} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#fff', color: page >= totalPages ? '#CBD5E1' : '#475569', fontSize: '13px', cursor: page >= totalPages ? 'default' : 'pointer' }}>Next</button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
