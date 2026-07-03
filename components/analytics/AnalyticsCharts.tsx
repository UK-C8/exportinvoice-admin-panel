'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

export interface AnalyticsData {
  docsPerDay: { date: string; count: number }[]
  signupsPerWeek: { week: string; count: number }[]
  currencyDist: { name: string; value: number }[]
  exportRoute: { name: string; value: number }[]
  topHsn: { code: string; count: number }[]
  topUsers: { email: string; count: number }[]
  totalDocs: number
  totalUsers: number
  totalWaitlist: number
  avgDocsPerUser: number
  range: string
}

const PIE_COLORS = ['#1B3A6B', '#C9922A', '#0D9488', '#7C3AED', '#E11D48', '#F59E0B']

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '24px' }}>
      <div style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', marginBottom: subtitle ? '2px' : '20px' }}>{title}</div>
      {subtitle && <div style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '20px' }}>{subtitle}</div>}
      {children}
    </div>
  )
}

export default function AnalyticsCharts({ data }: { data: AnalyticsData }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function setRange(r: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (r) params.set('range', r)
    else params.delete('range')
    router.push(`${pathname}?${params.toString()}`)
  }

  const ranges = [
    { value: '7d', label: '7D' },
    { value: '30d', label: '30D' },
    { value: '90d', label: '90D' },
    { value: '', label: 'All' },
  ]

  const summaryPills = [
    { label: 'Total Documents', value: data.totalDocs.toLocaleString() },
    { label: 'Total Users', value: data.totalUsers.toLocaleString() },
    { label: 'Waitlist Signups', value: data.totalWaitlist.toLocaleString() },
    { label: 'Avg Docs / User', value: data.avgDocsPerUser.toFixed(1) },
  ]

  return (
    <>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0 }}>Analytics</h1>
          <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px', marginBottom: 0 }}>Platform usage metrics and trends</p>
        </div>
        <div style={{ display: 'flex', gap: '4px', backgroundColor: '#F1F5F9', borderRadius: '8px', padding: '4px' }}>
          {ranges.map(({ value, label }) => (
            <button key={label} onClick={() => setRange(value)} style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', fontSize: '13px', fontWeight: 500, cursor: 'pointer', backgroundColor: data.range === (value || '') ? '#fff' : 'transparent', color: data.range === (value || '') ? '#0F172A' : '#64748B', boxShadow: data.range === (value || '') ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.15s' }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary pills */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {summaryPills.map(({ label, value }) => (
          <div key={label} style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '20px' }}>
            <div style={{ fontSize: '28px', fontWeight: 700, color: '#0F172A' }}>{value}</div>
            <div style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Docs per day */}
        <ChartCard title="Documents Created" subtitle="Daily document generation volume">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data.docsPerDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '13px' }} />
              <Line type="monotone" dataKey="count" stroke="#1B3A6B" strokeWidth={2} dot={false} name="Documents" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Signups per week */}
        <ChartCard title="New Signups" subtitle="Weekly user registration count">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.signupsPerWeek}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '13px' }} />
              <Bar dataKey="count" fill="#C9922A" radius={[4, 4, 0, 0]} name="Signups" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Currency distribution */}
        <ChartCard title="Currency Distribution" subtitle="Breakdown of invoice currencies">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data.currencyDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={45} paddingAngle={2}>
                {data.currencyDist.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '13px' }} />
              <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: '13px' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* LUT vs IGST */}
        <ChartCard title="Export Route" subtitle="LUT vs IGST Paid breakdown">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.exportRoute} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} tickLine={false} axisLine={false} width={80} />
              <Tooltip contentStyle={{ border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '13px' }} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} name="Invoices">
                {data.exportRoute.map((_, idx) => (
                  <Cell key={idx} fill={idx === 0 ? '#1B3A6B' : '#C9922A'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Top HSN codes */}
      <div style={{ marginBottom: '24px' }}>
        <ChartCard title="Top HSN / SAC Codes" subtitle="Most frequently used codes across all invoices">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.topHsn} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="code" tick={{ fontSize: 12, fill: '#475569' }} tickLine={false} axisLine={false} width={90} />
              <Tooltip contentStyle={{ border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '13px' }} />
              <Bar dataKey="count" fill="#0D9488" radius={[0, 4, 4, 0]} name="Usage" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Top users table */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '24px' }}>
        <div style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', marginBottom: '4px' }}>Most Active Users</div>
        <div style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '20px' }}>Users with the highest document creation volume</div>
        {data.topUsers.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '14px', padding: '32px 0' }}>No data available</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                {['#', 'User', 'Documents Created'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#64748B', paddingBottom: '10px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.topUsers.map((u, i) => (
                <tr key={u.email} style={{ borderBottom: i < data.topUsers.length - 1 ? '1px solid #F8F9FC' : 'none', height: '48px' }}>
                  <td style={{ fontSize: '13px', color: '#94A3B8', width: '32px' }}>{i + 1}</td>
                  <td style={{ fontSize: '14px', color: '#0F172A' }}>{u.email}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ flex: 1, height: '6px', backgroundColor: '#F1F5F9', borderRadius: '999px', maxWidth: '200px' }}>
                        <div style={{ width: `${(u.count / data.topUsers[0].count) * 100}%`, height: '100%', backgroundColor: '#1B3A6B', borderRadius: '999px' }} />
                      </div>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', minWidth: '24px' }}>{u.count}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
