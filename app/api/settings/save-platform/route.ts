import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { adminClient } from '@/lib/supabase/admin'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await adminClient.from('profiles').select('is_admin').eq('id', user.id).single()
  if (!profile?.is_admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { support_email, waitlist_active } = await req.json()

  const updates = [
    { key: 'support_email', value: support_email },
    { key: 'waitlist_active', value: waitlist_active },
  ]

  for (const { key, value } of updates) {
    await adminClient
      .from('platform_config')
      .update({ value, updated_at: new Date().toISOString(), updated_by: user.id })
      .eq('key', key)
  }

  await adminClient.from('admin_logs').insert({
    admin_id: user.id,
    action: 'update_platform_settings',
    details: { keys: ['support_email', 'waitlist_active'] },
  })

  return NextResponse.json({ success: true })
}
