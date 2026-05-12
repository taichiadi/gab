-- GAB 初期テーブル設計
-- 作成日：2026-05-04
-- 担当：技術担当（松橋）
--
-- 設計方針：
--   Phase1は自社販売のみ（shop_id = 自社固定）
--   Phase2以降で複数店舗対応に拡張する前提でshopsテーブルを最初から用意する

-- ===========================
-- shops（店舗）テーブル
-- ===========================
-- B2B展開時に複数の提携店舗を管理する
-- Phase1では自社1店舗のみ使用
CREATE TABLE IF NOT EXISTS shops (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  -- オーナー名：複数担当者がいる店舗の問い合わせ窓口
  owner_name TEXT NOT NULL,
  contact_email TEXT,
  -- category：専門カテゴリ（例：万年筆、カメラ、時計）
  -- 将来的に商材カテゴリでのフィルタリングに使う
  category TEXT NOT NULL,
  ebay_seller_id TEXT,
  -- commission_rate：代行手数料率（0.0〜1.0）
  -- Phase1は自社なので0.0で固定、Phase2で店舗ごとに設定
  commission_rate NUMERIC(4,3) NOT NULL DEFAULT 0.0
    CHECK (commission_rate >= 0 AND commission_rate <= 1),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===========================
-- items（商品）テーブル
-- ===========================
-- 在庫管理の中核テーブル
-- 仕入れから出品・売却まで1レコードで追跡する
CREATE TABLE IF NOT EXISTS items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE RESTRICT,
  -- 商品名：日本語と英語を両方持つ
  -- name_en はClaude APIで生成し、出品前に入力する
  name TEXT NOT NULL,
  name_en TEXT,
  brand TEXT,
  category TEXT NOT NULL,
  -- condition：eBayの標準コンディション表記に合わせる
  condition TEXT NOT NULL CHECK (condition IN ('new', 'like_new', 'good', 'fair', 'poor')),
  -- purchase_price：仕入れ値（円）
  -- 利益計算の基準になるため必須
  purchase_price INTEGER NOT NULL CHECK (purchase_price >= 0),
  -- target_price_usd：eBayでの目標販売価格（USD）
  -- Sold Itemsリサーチ後に設定する
  target_price_usd NUMERIC(10,2) CHECK (target_price_usd >= 0),
  description TEXT,
  description_en TEXT,
  -- ebay_listing_id：eBayで出品後に記録する
  -- このIDで在庫とeBayの出品を紐付ける
  ebay_listing_id TEXT,
  ebay_listing_url TEXT,
  -- status の遷移：draft → listed → sold（または unsold）
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'listed', 'sold', 'unsold')),
  -- images：Supabase Storageに保存した画像URLの配列
  images TEXT[] NOT NULL DEFAULT '{}',
  -- weight_g：国際送料の計算に使用（EMSは重量で料金が決まる）
  weight_g INTEGER CHECK (weight_g > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===========================
-- sales（売上）テーブル
-- ===========================
-- 成約した販売実績を記録する
-- 為替レートと利益は成約時点の値で確定させる（後から変わらないように）
CREATE TABLE IF NOT EXISTS sales (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE RESTRICT,
  -- USD建ての販売価格
  sale_price_usd NUMERIC(10,2) NOT NULL CHECK (sale_price_usd > 0),
  -- 成約時の為替レートで円換算した金額
  sale_price_jpy INTEGER NOT NULL CHECK (sale_price_jpy > 0),
  -- 成約時の為替レート（1USD = ?円）
  -- Open Exchange Rates APIから取得した値を記録する
  exchange_rate NUMERIC(8,2) NOT NULL CHECK (exchange_rate > 0),
  -- eBay手数料：最終販売価格の13%
  -- 出典：eBay公式 Selling fees（2024年時点）
  ebay_fee_usd NUMERIC(10,2) NOT NULL CHECK (ebay_fee_usd >= 0),
  -- 実際にかかった国際送料（EMSなど）
  shipping_cost_jpy INTEGER NOT NULL DEFAULT 0 CHECK (shipping_cost_jpy >= 0),
  -- 純利益 = 販売価格（円）- eBay手数料（円）- 仕入れ値 - 送料
  profit_jpy INTEGER NOT NULL,
  -- 代行手数料 = 純利益 × commission_rate（Phase1は0円）
  commission_jpy INTEGER NOT NULL DEFAULT 0 CHECK (commission_jpy >= 0),
  buyer_country TEXT,
  buyer_id TEXT,
  -- sold_at：eBayの成約日時（created_atとは別に記録する）
  sold_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===========================
-- expenses（経費）テーブル
-- ===========================
-- 梱包資材・送料差額・諸費用を記録する
-- 正確な利益を出すために必要
CREATE TABLE IF NOT EXISTS expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  -- shop_id が NULL → 全体の共通経費（例：梱包資材の一括購入）
  shop_id UUID REFERENCES shops(id) ON DELETE SET NULL,
  -- item_id が NULL → 商品単体に紐付かない経費
  item_id UUID REFERENCES items(id) ON DELETE SET NULL,
  -- category：集計・分析のための分類
  category TEXT NOT NULL
    CHECK (category IN ('shipping', 'packing', 'platform_fee', 'other')),
  description TEXT NOT NULL,
  amount_jpy INTEGER NOT NULL CHECK (amount_jpy > 0),
  expense_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===========================
-- インデックス
-- ===========================
CREATE INDEX IF NOT EXISTS idx_items_shop_id ON items(shop_id);
CREATE INDEX IF NOT EXISTS idx_items_status ON items(status);
CREATE INDEX IF NOT EXISTS idx_sales_shop_id ON sales(shop_id);
CREATE INDEX IF NOT EXISTS idx_sales_sold_at ON sales(sold_at DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_shop_id ON expenses(shop_id);
CREATE INDEX IF NOT EXISTS idx_expenses_expense_date ON expenses(expense_date DESC);

-- ===========================
-- updated_at の自動更新トリガー
-- ===========================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER shops_updated_at
  BEFORE UPDATE ON shops
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER items_updated_at
  BEFORE UPDATE ON items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ===========================
-- 初期データ（Phase1：自社店舗）
-- ===========================
-- Phase1では「GAB直販」として自社1店舗を登録する
INSERT INTO shops (name, owner_name, category, commission_rate)
VALUES ('GAB直販', '松橋', '文房具・雑貨', 0.0)
ON CONFLICT DO NOTHING;
