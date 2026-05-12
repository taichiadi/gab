import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabaseの環境変数が設定されていません。.env.localを確認してください。')
}

// クライアントサイドおよびサーバーサイド共通クライアント
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

// サービスロールが必要なサーバーサイド処理用
// Route Handler内でのみ使用すること（クライアントには絶対に渡さない）
export function createServiceClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEYが設定されていません。')
  }
  return createClient<Database>(supabaseUrl!, serviceRoleKey)
}
