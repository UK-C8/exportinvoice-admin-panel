// SERVER SIDE ONLY
// Never import this file in any component
// or file that has 'use client' at the top.
// This key bypasses all RLS policies.

import { createClient } from '@supabase/supabase-js'

export const adminClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
