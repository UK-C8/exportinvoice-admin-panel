import { adminClient } from '@/lib/supabase/admin'
import UsersTableClient, { UserRow } from '@/components/users/UsersTableClient'

const PER_PAGE = 20

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}) {
  const { q = '', status = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, parseInt(pageStr, 10) || 1)

  // Fetch profiles with search
  let profilesQuery = adminClient
    .from('profiles')
    .select('id, email, is_admin, disabled, created_at, updated_at')
    .order('created_at', { ascending: false })

  if (q) profilesQuery = profilesQuery.ilike('email', `%${q}%`)

  const { data: profiles } = await profilesQuery

  // Fetch auth users for last_sign_in_at
  const { data: { users: authUsers } } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 })
  const authMap = new Map(authUsers.map((u) => [u.id, u.last_sign_in_at ?? null]))

  // Fetch invoice counts
  const { data: invoiceRows } = await adminClient.from('invoices').select('user_id')
  const invoiceCountMap: Record<string, number> = {}
  for (const row of invoiceRows ?? []) {
    invoiceCountMap[row.user_id] = (invoiceCountMap[row.user_id] ?? 0) + 1
  }

  // Merge and compute status
  let merged: UserRow[] = (profiles ?? []).map((p) => ({
    id: p.id,
    email: p.email,
    is_admin: p.is_admin,
    disabled: p.disabled,
    created_at: p.created_at,
    updated_at: p.updated_at,
    last_sign_in_at: authMap.get(p.id) ?? null,
    invoice_count: invoiceCountMap[p.id] ?? 0,
  }))

  // Filter by status
  if (status === 'active') {
    merged = merged.filter((u) => {
      if (u.disabled || !u.last_sign_in_at) return false
      return (Date.now() - new Date(u.last_sign_in_at).getTime()) / 86400000 <= 7
    })
  } else if (status === 'inactive') {
    merged = merged.filter((u) => {
      if (u.disabled || !u.last_sign_in_at) return false
      return (Date.now() - new Date(u.last_sign_in_at).getTime()) / 86400000 > 7
    })
  } else if (status === 'pending') {
    merged = merged.filter((u) => !u.last_sign_in_at)
  }

  const total = merged.length
  const paged = merged.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <div style={{ padding: '32px' }}>
      <UsersTableClient
        users={paged}
        total={total}
        page={page}
        perPage={PER_PAGE}
        search={q}
        status={status}
      />
    </div>
  )
}
