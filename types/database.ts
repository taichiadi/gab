// Supabaseのテーブル構造に対応する型定義
// supabase gen types typescript で自動生成することも可能

// ============= ドメイン型 =============

export type Shop = {
  id: string
  name: string
  owner_name: string
  contact_email: string | null
  category: string               // 専門カテゴリ（例：万年筆、カメラ、時計）
  ebay_seller_id: string | null
  commission_rate: number        // 代行手数料率（0.0〜1.0）
  is_active: boolean
  created_at: string
  updated_at: string
}

export type Item = {
  id: string
  shop_id: string
  name: string                   // 商品名（日本語）
  name_en: string | null         // 英語商品名（AI生成）
  brand: string | null
  category: string
  condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor'
  purchase_price: number         // 仕入れ値（円）
  target_price_usd: number | null
  description: string | null     // 商品説明（日本語）
  description_en: string | null  // 英語説明文（AI生成）
  ebay_listing_id: string | null
  ebay_listing_url: string | null
  status: 'draft' | 'listed' | 'sold' | 'unsold'
  images: string[]               // Supabase StorageのURL配列
  weight_g: number | null        // 重量（グラム）：送料計算に使用
  created_at: string
  updated_at: string
}

export type Sale = {
  id: string
  item_id: string
  shop_id: string
  sale_price_usd: number
  sale_price_jpy: number         // 円換算（成約時のレートで確定）
  exchange_rate: number          // 成約時の為替レート
  ebay_fee_usd: number           // eBay手数料（USD）
  shipping_cost_jpy: number      // 国際送料実費（円）
  profit_jpy: number             // 純利益（円）
  commission_jpy: number         // 代行手数料（円）
  buyer_country: string | null
  buyer_id: string | null
  sold_at: string
  created_at: string
}

export type Expense = {
  id: string
  shop_id: string | null         // nullは全体共通経費
  item_id: string | null         // nullは商品に紐付かない経費
  category: 'shipping' | 'packing' | 'platform_fee' | 'other'
  description: string
  amount_jpy: number
  expense_date: string
  created_at: string
}

// ============= Supabase Database型 =============
// supabase-js v2 が要求する形式に合わせる

export type Database = {
  public: {
    Tables: {
      shops: {
        Row: Shop
        Insert: Omit<Shop, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Shop, 'id' | 'created_at'>>
        Relationships: []
      }
      items: {
        Row: Item
        // NULL許容またはDEFAULTがあるフィールドはオプションにする
        Insert: {
          shop_id: string
          name: string
          category: string
          condition: Item['condition']
          purchase_price: number      // 後で更新するためdraft保存時は0でもOK
          name_en?: string | null
          brand?: string | null
          target_price_usd?: number | null
          description?: string | null
          description_en?: string | null
          ebay_listing_id?: string | null
          ebay_listing_url?: string | null
          status?: Item['status']
          images?: string[]
          weight_g?: number | null
        }
        Update: Partial<Omit<Item, 'id' | 'created_at'>>
        Relationships: []
      }
      sales: {
        Row: Sale
        Insert: {
          item_id: string
          shop_id: string
          sale_price_usd: number
          sale_price_jpy: number
          exchange_rate: number
          ebay_fee_usd: number
          shipping_cost_jpy: number
          profit_jpy: number
          commission_jpy: number
          sold_at: string
          buyer_country?: string | null
          buyer_id?: string | null
        }
        Update: Partial<Omit<Sale, 'id' | 'created_at'>>
        Relationships: []
      }
      expenses: {
        Row: Expense
        Insert: Omit<Expense, 'id' | 'created_at'>
        Update: Partial<Omit<Expense, 'id' | 'created_at'>>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
