import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://okgclxjbbhjisplzzgpg.supabase.co'
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fSHCp4NknLjPJpquANBKzA_Q3ngBIfA'

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
