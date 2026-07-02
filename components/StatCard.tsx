interface StatCardProps {
  label: string
  value: number | string
  subtext: string
  accentColor: string
}

export default function StatCard({ label, value, subtext, accentColor }: StatCardProps) {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        border: '1px solid #E2E8F0',
        borderLeft: `4px solid ${accentColor}`,
        padding: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      }}
    >
      <div
        style={{
          fontSize: '12px',
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          color: '#64748B',
          marginBottom: '8px',
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: '32px', fontWeight: 700, color: '#0F172A', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: '13px', color: '#94A3B8', marginTop: '4px' }}>{subtext}</div>
    </div>
  )
}
