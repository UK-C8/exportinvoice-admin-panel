'use client'

import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { showToast } from '@/components/Toast'

interface ConfigValues {
  declaration_lut: string
  declaration_igst: string
  disclaimer_text: string
  support_email: string
  waitlist_active: boolean
}

interface LogRow {
  id: string
  action: string
  created_at: string
  admin_email: string | null
  details: Record<string, unknown>
}

interface Props {
  config: ConfigValues
  logs: LogRow[]
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{ width: '44px', height: '24px', borderRadius: '999px', border: 'none', backgroundColor: checked ? '#1B3A6B' : '#CBD5E1', position: 'relative', cursor: 'pointer', transition: 'background-color 0.2s', flexShrink: 0 }}
    >
      <span style={{ position: 'absolute', top: '3px', left: checked ? '23px' : '3px', width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
    </button>
  )
}

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '24px', marginBottom: '24px' }}>
      {children}
    </div>
  )
}

function Field({ label, subtext, children }: { label: string; subtext: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginBottom: '2px' }}>{label}</div>
      <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '8px' }}>{subtext}</div>
      {children}
    </div>
  )
}

function formatDateTime(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const ACTION_LABELS: Record<string, string> = {
  update_compliance_text: 'Updated compliance text',
  update_platform_settings: 'Updated platform settings',
}

export default function SettingsClient({ config: initConfig, logs }: Props) {
  const [lutText, setLutText] = useState(initConfig.declaration_lut)
  const [igstText, setIgstText] = useState(initConfig.declaration_igst)
  const [disclaimerText, setDisclaimerText] = useState(initConfig.disclaimer_text)
  const [supportEmail, setSupportEmail] = useState(initConfig.support_email)
  const [waitlistActive, setWaitlistActive] = useState(initConfig.waitlist_active)
  const [savingCompliance, setSavingCompliance] = useState(false)
  const [savingPlatform, setSavingPlatform] = useState(false)

  async function handleSaveCompliance() {
    setSavingCompliance(true)
    try {
      const res = await fetch('/api/settings/save-compliance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ declaration_lut: lutText, declaration_igst: igstText, disclaimer_text: disclaimerText }),
      })
      if (!res.ok) throw new Error()
      showToast('success', 'Compliance text updated')
    } catch {
      showToast('error', 'Failed to save compliance text')
    } finally {
      setSavingCompliance(false)
    }
  }

  async function handleSavePlatform() {
    setSavingPlatform(true)
    try {
      const res = await fetch('/api/settings/save-platform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ support_email: supportEmail, waitlist_active: String(waitlistActive) }),
      })
      if (!res.ok) throw new Error()
      showToast('success', 'Platform settings saved')
    } catch {
      showToast('error', 'Failed to save platform settings')
    } finally {
      setSavingPlatform(false)
    }
  }

  const textareaBase: React.CSSProperties = {
    width: '100%',
    border: '1px solid #E2E8F0',
    borderRadius: '4px',
    padding: '10px',
    fontSize: '13px',
    fontFamily: 'monospace',
    resize: 'vertical',
    outline: 'none',
    boxSizing: 'border-box',
    color: '#0F172A',
    lineHeight: '1.5',
  }

  return (
    <>
      {/* Page heading */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0 }}>Settings</h1>
        <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px', marginBottom: 0 }}>Platform configuration managed from the admin panel</p>
      </div>

      {/* Section 1 — Compliance Text */}
      <SectionCard>
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A', marginBottom: '4px' }}>Compliance Declaration Text</div>
        <div style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '16px' }}>
          These texts appear verbatim on every invoice PDF. Verify with your CA before updating. Changes apply to all new invoices immediately.
        </div>

        {/* Warning banner */}
        <div style={{ backgroundColor: '#FEF3C7', borderLeft: '4px solid #D4821A', padding: '12px 16px', borderRadius: '6px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <AlertTriangle size={16} color="#D4821A" style={{ flexShrink: 0, marginTop: '1px' }} />
          <span style={{ fontSize: '13px', color: '#92400E' }}>
            These are legal declarations. Do not change the wording without consulting a Chartered Accountant or export compliance expert.
          </span>
        </div>

        <Field label="LUT / Bond Route Declaration" subtext="Shown on invoices where exporter selects LUT zero-rated export">
          <textarea
            value={lutText}
            onChange={(e) => setLutText(e.target.value)}
            style={{ ...textareaBase, height: '100px' }}
            onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
            onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
          />
        </Field>

        <Field label="IGST Paid Route Declaration" subtext="Shown on invoices where exporter selects IGST-paid export">
          <textarea
            value={igstText}
            onChange={(e) => setIgstText(e.target.value)}
            style={{ ...textareaBase, height: '100px' }}
            onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
            onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
          />
        </Field>

        <Field label="PDF Footer Disclaimer" subtext="Printed at the bottom of every invoice PDF">
          <textarea
            value={disclaimerText}
            onChange={(e) => setDisclaimerText(e.target.value)}
            style={{ ...textareaBase, height: '60px' }}
            onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
            onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
          />
        </Field>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={handleSaveCompliance}
            disabled={savingCompliance}
            style={{ padding: '8px 20px', backgroundColor: '#1B3A6B', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: savingCompliance ? 'not-allowed' : 'pointer', opacity: savingCompliance ? 0.7 : 1 }}
          >
            {savingCompliance ? 'Saving…' : 'Save Compliance Settings'}
          </button>
        </div>
      </SectionCard>

      {/* Section 2 — Platform Settings */}
      <SectionCard>
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A', marginBottom: '20px' }}>Platform Settings</div>

        <Field label="Support Email Address" subtext="Shown to users when they need help">
          <input
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            style={{ width: '100%', height: '40px', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0 12px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', color: '#0F172A' }}
            onFocus={(e) => (e.target.style.borderColor = '#1B3A6B')}
            onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
          />
        </Field>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', border: '1px solid #E2E8F0', borderRadius: '8px', marginBottom: '20px' }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>Waitlist Capture</div>
            <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>Show the waitlist signup prompt to users after they generate a PDF</div>
          </div>
          <Toggle checked={waitlistActive} onChange={setWaitlistActive} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={handleSavePlatform}
            disabled={savingPlatform}
            style={{ padding: '8px 20px', backgroundColor: '#1B3A6B', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: savingPlatform ? 'not-allowed' : 'pointer', opacity: savingPlatform ? 0.7 : 1 }}
          >
            {savingPlatform ? 'Saving…' : 'Save Platform Settings'}
          </button>
        </div>
      </SectionCard>

      {/* Section 3 — Config History */}
      <SectionCard>
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A', marginBottom: '4px' }}>Recent Config Changes</div>
        <div style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '20px' }}>Last 10 changes made to platform settings</div>

        {logs.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '14px', padding: '32px 0' }}>No configuration changes recorded yet</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                {['Setting', 'Changed By', 'Changed At', 'Details'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#64748B', padding: '0 0 10px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={log.id} style={{ borderBottom: i < logs.length - 1 ? '1px solid #F8F9FC' : 'none', height: '48px' }}>
                  <td style={{ fontSize: '14px', color: '#0F172A', fontWeight: 500 }}>{ACTION_LABELS[log.action] ?? log.action}</td>
                  <td style={{ fontSize: '13px', color: '#64748B' }}>{log.admin_email ?? 'Unknown'}</td>
                  <td style={{ fontSize: '13px', color: '#64748B' }}>{formatDateTime(log.created_at)}</td>
                  <td style={{ fontSize: '12px', color: '#94A3B8', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {Object.keys(log.details).length > 0 ? Object.keys(log.details).join(', ') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </SectionCard>
    </>
  )
}
