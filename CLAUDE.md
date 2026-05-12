@AGENTS.md

# GAB - Global Asset Bridge

## プロジェクト概要
日本の専門店（万年筆・カメラ・時計等）の海外販売を代行するB2Bサービス。
複数店舗の在庫・出品・売上・CSを一元管理するダッシュボードが核心。

---

## 技術スタック
- Frontend: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Backend: Supabase (DB + Auth + Storage)
- AI: Claude API (claude-sonnet-4-5)
- Deploy: Vercel
- 外部API: eBay Browse API、Open Exchange Rates

---

## ディレクトリ構成

```
/app                    - Next.js App Router（画面・APIルート）
/components             - 再利用UIコンポーネント
  /listing              - 出品支援ツール関連
  /simulator            - 利益計算シミュレーター関連
  /dashboard            - 在庫・売上ダッシュボード関連
/lib                    - APIクライアント・ユーティリティ
  supabase.ts           - Supabaseクライアント
  claude.ts             - Claude APIクライアント
  exchange.ts           - 為替APIクライアント
/types                  - TypeScript型定義（共通）
/supabase
  /migrations           - DBマイグレーションSQLファイル
```

---

## 開発ルール（必須）

- **コメントは日本語でOK**
- **型定義を必ず書く（any禁止）**
- **エラーハンドリングを必ず実装する**
- **コンポーネントは200行以内に収める**
- **環境変数は.env.localに。公開用はNEXT_PUBLIC_プレフィックスをつける**

---

## 現在のフェーズ
Phase 1（Month 1〜3）：自社eBay販売の効率化ツール構築

## 優先タスク（常に最新化する）
1. 出品支援ツール（AI英文生成） → /app/listing/
2. 利益計算シミュレーター → /app/simulator/
3. 在庫管理ダッシュボード → /app/dashboard/
