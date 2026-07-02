'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (searchParams.get('error') === 'unauthorized') {
      setError('You do not have admin access. This panel is for Centr8 team only.')
    }
  }, [searchParams])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      setError('Supabase is not configured. Fill in .env.local and restart the server.')
      setLoading(false)
      return
    }

    const supabase = createClient()

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError || !authData.session) {
      setError('Invalid email or password.')
      setLoading(false)
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', authData.session.user.id)
      .single()

    if (!profile?.is_admin) {
      await supabase.auth.signOut()
      setError('You do not have admin access. This panel is for Centr8 team only.')
      setLoading(false)
      return
    }

    router.push('/dashboard')
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {error && (
        <div
          style={{
            backgroundColor: '#FEE2E2',
            borderLeft: '3px solid #C0392B',
            color: '#922B21',
            fontSize: '13px',
            padding: '12px',
            borderRadius: '6px',
          }}
        >
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label
          htmlFor="email"
          style={{ fontSize: '13px', fontWeight: 500, color: '#000000' }}
        >
          Email Address
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: '100%',
            height: '40px',
            border: '1px solid #E2E8F0',
            borderRadius: '4px',
            padding: '0 12px',
            fontSize: '14px',
            outline: 'none',
            boxSizing: 'border-box',
          }}
          onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
          onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
          disabled={loading}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label
          htmlFor="password"
          style={{ fontSize: '13px', fontWeight: 500, color: '#000000' }}
        >
          Password
        </label>
        <div style={{ position: 'relative' }}>
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: '100%',
              height: '40px',
              border: '1px solid #E2E8F0',
              borderRadius: '4px',
              padding: '0 40px 0 12px',
              fontSize: '14px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
            onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              color: '#94A3B8',
              display: 'flex',
              alignItems: 'center',
            }}
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          width: '100%',
          height: '48px',
          backgroundColor: loading ? '#2d5fa8' : '#1B3A6B',
          color: '#fff',
          fontSize: '15px',
          fontWeight: 600,
          borderRadius: '6px',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          marginTop: '4px',
          transition: 'background-color 0.15s',
        }}
        onMouseEnter={(e) => {
          if (!loading) (e.currentTarget.style.backgroundColor = '#122850')
        }}
        onMouseLeave={(e) => {
          if (!loading) (e.currentTarget.style.backgroundColor = '#1B3A6B')
        }}
      >
        {loading ? (
          <>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              style={{ animation: 'spin 0.75s linear infinite' }}
            >
              <circle cx="8" cy="8" r="6" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
              <path d="M8 2a6 6 0 0 1 6 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Signing in...
          </>
        ) : (
          'Sign In'
        )}
      </button>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: #1e1e1e; opacity: 1; }
      `}</style>
    </form>
  )
}
