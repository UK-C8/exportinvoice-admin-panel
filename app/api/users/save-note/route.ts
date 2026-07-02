import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { adminClient } from '@/lib/supabase/admin'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await adminClient.from('profiles').select('is_admin').eq('id', user.id).single()
  if (!profile?.is_admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, note } = await req.json()
  if (!userId || !note) return NextResponse.json({ error: 'userId and note required' }, { status: 400 })

  await adminClient.from('admin_logs').insert({
    admin_id: user.id,
    action: 'admin_note',
    target_user_id: userId,
    details: { note: note.slice(0, 200) },
  })

  return NextResponse.json({ success: true })
}
