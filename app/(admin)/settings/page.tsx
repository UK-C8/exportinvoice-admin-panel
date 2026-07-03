import { adminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import SettingsClient from '@/components/settings/SettingsClient'

export default async function SettingsPage() {
  // Fetch all config keys
  const { data: configRows } = await adminClient
    .from('platform_config')
    .select('key, value')

  const configMap: Record<string, string> = {}
  for (const row of configRows ?? []) {
    configMap[row.key] = row.value
  }

  const config = {
    declaration_lut: configMap['declaration_lut'] ?? '',
    declaration_igst: configMap['declaration_igst'] ?? '',
    disclaimer_text: configMap['disclaimer_text'] ?? '',
    support_email: configMap['support_email'] ?? '',
    waitlist_active: configMap['waitlist_active'] === 'true',
  }

  // Fetch recent config change logs (last 10 update_ actions)
  const { data: logRows } = await adminClient
    .from('admin_logs')
    .select('id, action, admin_id, created_at, details')
    .like('action', 'update_%')
    .order('created_at', { ascending: false })
    .limit(10)

  // Get admin emails for log display
  const adminIds = [...new Set((logRows ?? []).map((l) => l.admin_id).filter(Boolean))]
  const { data: adminProfiles } = adminIds.length > 0
    ? await adminClient.from('profiles').select('id, email').in('id', adminIds)
    : { data: [] }
  const adminEmailMap = new Map((adminProfiles ?? []).map((p) => [p.id, p.email]))

  const logs = (logRows ?? []).map((l) => ({
    id: l.id,
    action: l.action,
    created_at: l.created_at,
    admin_email: adminEmailMap.get(l.admin_id) ?? null,
    details: (l.details as Record<string, unknown>) ?? {},
  }))

  return (
    <div style={{ padding: '32px' }}>
      <SettingsClient config={config} logs={logs} />
    </div>
  )
}
