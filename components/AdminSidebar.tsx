'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  FileText,
  ListChecks,
  BarChart2,
  ShieldCheck,
  LogOut,
  Settings,
  UserCircle,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Users', href: '/users', icon: Users },
  { label: 'Invoices', href: '/invoices', icon: FileText },
  { label: 'Waitlist', href: '/waitlist', icon: ListChecks },
  { label: 'Analytics', href: '/analytics', icon: BarChart2 },
]

const bottomNavItems = [
  { label: 'Settings', href: '/settings', icon: Settings },
  { label: 'Profile', href: '/profile', icon: UserCircle },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [email, setEmail] = useState<string | null>(null)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null)
    })
  }, [])

  async function handleLogout() {
    setLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  function isActive(href: string) {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  return (
    <div
      style={{
        width: '240px',
        minWidth: '240px',
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: 0,
        backgroundColor: '#0F2347',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 20,
      }}
    >
      {/* Logo */}
      <div style={{ padding: '24px 24px 0' }}>
        <div style={{ marginBottom: '4px' }}>
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>
            ExportInvoice<span style={{ color: '#C9922A' }}>Pro</span>
          </span>
        </div>
        <span
          style={{
            display: 'inline-block',
            backgroundColor: '#C0392B',
            color: '#ffffff',
            fontSize: '11px',
            fontWeight: 600,
            padding: '4px 8px',
            borderRadius: '999px',
          }}
        >
          ADMIN
        </span>
        <div
          style={{
            marginTop: '20px',
            height: '1px',
            backgroundColor: 'rgba(255,255,255,0.08)',
          }}
        />
      </div>

      {/* Navigation */}
      <div style={{ padding: '16px 12px', flex: 1 }}>
        <div
          style={{
            fontSize: '10px',
            fontWeight: 600,
            color: '#475569',
            letterSpacing: '1px',
            marginBottom: '8px',
            paddingLeft: '12px',
          }}
        >
          MAIN MENU
        </div>

        {navItems.map(({ label, href, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                height: '44px',
                borderRadius: '8px',
                padding: '0 12px',
                marginBottom: '4px',
                textDecoration: 'none',
                backgroundColor: active ? '#1B3A6B' : 'transparent',
                borderLeft: active ? '3px solid #C9922A' : '3px solid transparent',
                color: active ? '#ffffff' : '#94A3B8',
                fontSize: '14px',
                fontWeight: 500,
                transition: 'background-color 0.15s, color 0.15s',
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'
                  e.currentTarget.style.color = '#CBD5E1'
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = '#94A3B8'
                }
              }}
            >
              <Icon size={20} />
              {label}
            </Link>
          )
        })}

        <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.08)', margin: '8px 0' }} />

        {bottomNavItems.map(({ label, href, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                height: '44px',
                borderRadius: '8px',
                padding: '0 12px',
                marginBottom: '4px',
                textDecoration: 'none',
                backgroundColor: active ? '#1B3A6B' : 'transparent',
                borderLeft: active ? '3px solid #C9922A' : '3px solid transparent',
                color: active ? '#ffffff' : '#94A3B8',
                fontSize: '14px',
                fontWeight: 500,
                transition: 'background-color 0.15s, color 0.15s',
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'
                  e.currentTarget.style.color = '#CBD5E1'
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = '#94A3B8'
                }
              }}
            >
              <Icon size={20} />
              {label}
            </Link>
          )
        })}
      </div>

      {/* Bottom section */}
      <div
        style={{
          padding: '16px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <ShieldCheck size={16} color="#C9922A" />
          <span style={{ fontSize: '13px', color: '#94A3B8' }}>Centr8 Admin</span>
        </div>
        {email && (
          <div
            style={{
              fontSize: '12px',
              color: '#64748B',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              marginBottom: '12px',
            }}
          >
            {email}
          </div>
        )}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          style={{
            width: '100%',
            height: '40px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: 'rgba(255,255,255,0.06)',
            color: '#94A3B8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: loggingOut ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            transition: 'background-color 0.15s, color 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.15)'
            e.currentTarget.style.color = '#EF4444'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'
            e.currentTarget.style.color = '#94A3B8'
          }}
        >
          <LogOut size={16} />
          {loggingOut ? 'Logging out…' : 'Logout'}
        </button>
      </div>
    </div>
  )
}
