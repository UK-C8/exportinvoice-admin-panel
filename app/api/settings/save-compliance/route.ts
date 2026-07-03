import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { adminClient } from '@/lib/supabase/admin'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await adminClient.from('profiles').select('is_admin').eq('id', user.id).single()
  if (!profile?.is_admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { declaration_lut, declaration_igst, disclaimer_text } = await req.json()

  const updates = [
    { key: 'declaration_lut', value: declaration_lut },
    { key: 'declaration_igst', value: declaration_igst },
    { key: 'disclaimer_text', value: disclaimer_text },
  ]

  for (const { key, value } of updates) {
    await adminClient
      .from('platform_config')
      .update({ value, updated_at: new Date().toISOString(), updated_by: user.id })
      .eq('key', key)
  }

  await adminClient.from('admin_logs').insert({
    admin_id: user.id,
    action: 'update_compliance_text',
    details: { keys: ['declaration_lut', 'declaration_igst', 'disclaimer_text'] },
  })

  return NextResponse.json({ success: true })
}
