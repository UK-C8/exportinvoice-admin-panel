import { Suspense } from 'react'
import LoginForm from './LoginForm'

export const metadata = {
  title: 'Admin Login — ExportInvoice Pro',
}

export default function LoginPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0F2347',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        style={{
          backgroundColor: '#fff',
          width: '100%',
          maxWidth: '420px',
          borderRadius: '12px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
          padding: '40px',
        }}
      >
        {/* Logo block */}
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '6px',
            }}
          >
            <span style={{ fontSize: '20px', fontWeight: 700, color: '#1B3A6B' }}>
              ExportInvoice
              <span style={{ color: '#C9922A' }}>Pro</span>
            </span>
            <span
              style={{
                backgroundColor: '#C0392B',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 500,
                padding: '2px 8px',
                borderRadius: '999px',
              }}
            >
              ADMIN
            </span>
          </div>
          <p style={{ fontSize: '13px', color: '#94A3B8', margin: 0 }}>Admin Access Only</p>
        </div>

        {/* Divider */}
        <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: '24px 0' }} />

        {/* Form */}
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>

        {/* Footer */}
        <p
          style={{
            textAlign: 'center',
            fontSize: '11px',
            color: '#94A3B8',
            marginTop: '24px',
            marginBottom: 0,
          }}
        >
          ExportInvoice Pro Admin Panel
        </p>
      </div>
    </div>
  )
}
