/**
 * Supabase 接続確認スクリプト
 * 実行: npm run check:supabase
 *
 * 確認内容:
 *   1. .env.local の環境変数が正しく設定されているか
 *   2. anon key で shops テーブルに接続できるか
 *   3. service role key で items テーブルに接続できるか
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// .env.local をファイルから直接読み込む（dotenv 不要）
function loadEnvLocal(): void {
  const path = resolve(process.cwd(), '.env.local')
  try {
    const content = readFileSync(path, 'utf-8')
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const idx = trimmed.indexOf('=')
      if (idx < 0) continue
      const key = trimmed.slice(0, idx).trim()
      const value = trimmed.slice(idx + 1).trim()
      process.env[key] = value
    }
  } catch {
    console.error('❌  .env.local が見つかりません。プロジェクトルートに作成してください。')
    process.exit(1)
  }
}

// テンプレート値のままかどうか判定
function isPlaceholder(value: string): boolean {
  return value.includes('your-') || value.includes('your_') || value === ''
}

async function main(): Promise<void> {
  loadEnvLocal()

  const url        = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const anonKey    = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''

  console.log('\n==============================')
  console.log('  Supabase 接続確認')
  console.log('==============================\n')

  // ── Step 1: 環境変数の存在確認 ──
  console.log('[Step 1] 環境変数チェック')
  const vars = [
    { name: 'NEXT_PUBLIC_SUPABASE_URL',      value: url },
    { name: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', value: anonKey },
    { name: 'SUPABASE_SERVICE_ROLE_KEY',     value: serviceKey },
  ]
  let hasEnvError = false
  for (const { name, value } of vars) {
    if (!value || isPlaceholder(value)) {
      console.error(`  ❌  ${name} が未設定（テンプレート値のまま）`)
      hasEnvError = true
    } else {
      // 先頭20文字だけ表示してキーを隠す
      console.log(`  ✅  ${name} = ${value.slice(0, 20)}...`)
    }
  }
  if (hasEnvError) {
    console.log('\n👉  .env.local に正しい値を入力してから再実行してください。')
    console.log('    取得場所: Supabase ダッシュボード > Settings > API\n')
    process.exit(1)
  }

  // ── Step 2: anon key で接続テスト ──
  console.log('\n[Step 2] anon key 接続テスト（shops テーブル）')
  const supabase = createClient(url, anonKey)
  const { data: shops, error: shopsErr } = await supabase
    .from('shops')
    .select('id, name')
    .limit(1)

  if (shopsErr) {
    console.error(`  ❌  接続エラー: ${shopsErr.message}`)
    if (shopsErr.message.includes('does not exist')) {
      console.log('  👉  テーブルが存在しません。マイグレーションを実行してください。')
      console.log('      手順: Supabase ダッシュボード > SQL Editor')
      console.log('            supabase/migrations/001_initial.sql の内容を貼り付けて実行\n')
    }
    process.exit(1)
  }
  console.log('  ✅  接続OK！ shops テーブル確認済み')
  if (shops && shops.length > 0) {
    console.log(`  📦  登録済みショップ: "${shops[0].name}"`)
  } else {
    console.log('  ⚠️   ショップデータなし（マイグレーションのINSERTが未実行の可能性あり）')
  }

  // ── Step 3: service role key で接続テスト ──
  console.log('\n[Step 3] service role key 接続テスト（items テーブル）')
  const serviceClient = createClient(url, serviceKey)
  const { error: itemsErr } = await serviceClient
    .from('items')
    .select('id')
    .limit(1)

  if (itemsErr) {
    console.error(`  ❌  service role エラー: ${itemsErr.message}`)
    process.exit(1)
  }
  console.log('  ✅  service role key OK！')

  console.log('\n==============================')
  console.log('  ✅ すべての接続確認が完了！')
  console.log('  開発を続けてください。')
  console.log('==============================\n')
}

main().catch((err: unknown) => {
  const msg = err instanceof Error ? err.message : String(err)
  console.error('\n予期しないエラー:', msg)
  process.exit(1)
})
