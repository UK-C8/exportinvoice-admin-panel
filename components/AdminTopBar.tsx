'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const titleMap: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/users': 'Users',
  '/invoices': 'All Invoices',
  '/waitlist': 'Waitlist',
  '/analytics': 'Analytics',
}

function getTitle(pathname: string): string {
  if (titleMap[pathname]) return titleMap[pathname]
  if (/^\/users\/[^/]+$/.test(pathname)) return 'User Detail'
  return 'Admin'
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function AdminTopBar() {
  const pathname = usePathname()
  const [email, setEmail] = useState<string | null>(null)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null)
    })
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const title = getTitle(pathname)
  const dateStr = formatDate(now)
  const avatarLetter = email ? email[0].toUpperCase() : 'A'

  return (
    <div
      style={{
        height: '64px',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #E2E8F0',
        padding: '0 32px',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <span style={{ fontSize: '20px', fontWeight: 600, color: '#0F172A' }}>{title}</span>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <span style={{ fontSize: '13px', color: '#64748B' }}>{dateStr}</span>
        <div style={{ width: '1px', height: '20px', backgroundColor: '#E2E8F0' }} />
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: '#1B3A6B',
            color: '#ffffff',
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {avatarLetter}
        </div>
      </div>
    </div>
  )
}
