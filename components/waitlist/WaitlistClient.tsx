'use client'

import { useState, useRef } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Search, Download, Users } from 'lucide-react'

export interface WaitlistRow {
  id: string
  email: string
  feature: string
  created_at: string
  is_registered: boolean
}

interface FeatureStat {
  slug: string
  label: string
  count: number
  color: string
}

interface Props {
  rows: WaitlistRow[]
  allRows: WaitlistRow[]
  total: number
  page: number
  perPage: number
  search: string
  feature: string
  source: string
  featureStats: FeatureStat[]
}

const FEATURE_MAP: Record<string, string> = {
  'e-invoice-irn': 'e-Invoice / IRN',
  'e-way-bill': 'E-Way Bill',
  'tally-export': 'Tally Export',
  'zoho-export': 'Zoho Export',
}

const FEATURE_COLORS = ['#1B3A6B', '#C9922A', '#0D9488', '#7C3AED']

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function WaitlistClient({ rows, allRows, total, page, perPage, search: initSearch, feature: initFeature, source: initSource, featureStats }: Props) {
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

  function handleFeatureFilter(slug: string) {
    updateParam('feature', initFeature === slug ? '' : slug)
  }

  function handleExportCSV() {
    const csvRows = [
      ['Email', 'Feature', 'Source', 'Joined'],
      ...allRows.map((r) => [
        r.email,
        FEATURE_MAP[r.feature] ?? r.feature,
        r.is_registered ? 'Registered User' : 'Guest',
        formatDate(r.created_at),
      ]),
    ]
    const csv = csvRows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `waitlist-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  const topFeature = featureStats.reduce((a, b) => (a.count > b.count ? a : b), featureStats[0])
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0 }}>Feature Waitlist</h1>
          <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px', marginBottom: 0 }}>Users waiting for upcoming platform features</p>
        </div>
        <button onClick={handleExportCSV} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#fff', color: '#475569', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Feature demand cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {featureStats.map((fs) => {
          const isActive = initFeature === fs.slug
          return (
            <button
              key={fs.slug}
              onClick={() => handleFeatureFilter(fs.slug)}
              style={{ border: isActive ? `2px solid ${fs.color}` : '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: isActive ? `${fs.color}0D` : '#fff', padding: '20px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' }}
            >
              <div style={{ fontSize: '24px', fontWeight: 700, color: fs.color }}>{fs.count}</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', marginTop: '4px' }}>{fs.label}</div>
              <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
                {allRows.length > 0 ? Math.round((fs.count / allRows.length) * 100) : 0}% of waitlist
              </div>
            </button>
          )
        })}
      </div>

      {/* Highest demand callout */}
      {topFeature && (
        <div style={{ backgroundColor: '#EEF2FF', border: '1px solid #C7D2FE', borderRadius: '8px', padding: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontSize: '20px' }}>🔥</div>
          <div>
            <span style={{ fontSize: '14px', fontWeight: 600, color: '#1B3A6B' }}>Highest demand: </span>
            <span style={{ fontSize: '14px', color: '#1B3A6B' }}>{topFeature.label} with {topFeature.count} signups</span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input
              value={searchVal}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by email"
              style={{ width: '100%', height: '40px', border: '1px solid #E2E8F0', borderRadius: '6px', paddingLeft: '36px', paddingRight: '12px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', color: '#0F172A' }}
              onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
              onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
            />
          </div>
          <select defaultValue={initFeature} onChange={(e) => updateParam('feature', e.target.value)} style={{ width: '180px', height: '40px', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0 12px', fontSize: '14px', color: '#0F172A', background: '#fff', outline: 'none', cursor: 'pointer' }}>
            <option value="">All Features</option>
            {featureStats.map((fs) => <option key={fs.slug} value={fs.slug}>{fs.label}</option>)}
          </select>
          <select defaultValue={initSource} onChange={(e) => updateParam('source', e.target.value)} style={{ width: '160px', height: '40px', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0 12px', fontSize: '14px', color: '#0F172A', background: '#fff', outline: 'none', cursor: 'pointer' }}>
            <option value="">All Sources</option>
            <option value="registered">Registered User</option>
            <option value="guest">Guest</option>
          </select>
        </div>
        <div style={{ fontSize: '13px', color: '#64748B', marginTop: '10px' }}>Showing {start}–{end} of {total} entries</div>
      </div>

      {/* Table */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'visible' }}>
        {rows.length === 0 ? (
          <div style={{ padding: '80px 0', textAlign: 'center' }}>
            <Users size={48} color="#E2E8F0" style={{ marginBottom: '12px' }} />
            <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>No waitlist entries found</div>
            <div style={{ fontSize: '14px', color: '#94A3B8', marginTop: '4px' }}>Try adjusting your filters</div>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8F9FC', borderBottom: '2px solid #E2E8F0' }}>
                {['Email', 'Feature Requested', 'Source', 'Joined'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#64748B', padding: '12px 16px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.id} style={{ height: '52px', borderBottom: i < rows.length - 1 ? '1px solid #F8F9FC' : 'none' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAFAFA')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td style={{ padding: '0 16px', fontSize: '14px', color: '#0F172A' }}>{row.email}</td>
                  <td style={{ padding: '0 16px' }}>
                    <span style={{ backgroundColor: '#EEF2FF', color: '#1B3A6B', fontSize: '12px', fontWeight: 500, padding: '3px 8px', borderRadius: '999px' }}>
                      {FEATURE_MAP[row.feature] ?? row.feature}
                    </span>
                  </td>
                  <td style={{ padding: '0 16px' }}>
                    <span style={{ backgroundColor: row.is_registered ? '#D1FAE5' : '#F1F5F9', color: row.is_registered ? '#065F46' : '#475569', fontSize: '12px', fontWeight: 500, padding: '3px 8px', borderRadius: '999px' }}>
                      {row.is_registered ? 'Registered User' : 'Guest'}
                    </span>
                  </td>
                  <td style={{ padding: '0 16px', fontSize: '13px', color: '#64748B' }}>{formatDate(row.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {total > perPage && (
          <div style={{ padding: '16px', borderTop: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', color: '#64748B' }}>Showing {start}–{end} of {total}</span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button onClick={() => handlePageChange(page - 1)} disabled={page <= 1} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#fff', color: page <= 1 ? '#CBD5E1' : '#475569', fontSize: '13px', cursor: page <= 1 ? 'default' : 'pointer' }}>Previous</button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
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
