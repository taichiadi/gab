// 出品支援ツールの型定義

export type Category = 'fountain_pen' | 'camera' | 'watch' | 'other'

export const CATEGORY_LABELS: Record<Category, string> = {
  fountain_pen: '万年筆',
  camera: 'カメラ',
  watch: '時計',
  other: 'その他',
}

export type Condition = 'new' | 'mint' | 'excellent' | 'junk'

export const CONDITION_LABELS: Record<Condition, string> = {
  new: '新品（未使用・未開封）',
  mint: '美品（ほぼ未使用）',
  excellent: '良品（使用感あり）',
  junk: '難あり品（訳あり）',
}

// eBayの英語表現
export const CONDITION_EBAY: Record<Condition, string> = {
  new: 'Brand New, never used, original packaging intact',
  mint: 'Mint condition, barely used, no visible wear',
  excellent: 'Excellent used condition, minor signs of use only',
  junk: 'For parts or not working – sold as-is, no returns',
}

// ユーザーが入力する商品情報
export type ProductInput = {
  category: Category
  maker: string    // メーカー（例：Pilot、Nikon、Seiko）
  model: string    // 型番・モデル名（例：Custom 742、F3、SKX007）
  condition: Condition
  notes: string    // 特記事項（日本語自由記述）
}

// 生成された英文の各セクション
export type GeneratedListing = {
  title: string           // eBayタイトル（80文字以内）
  itemDescription: string // Item Description（状態・特徴）
  specifications: string  // Specifications（スペック箇条書き）
  shipping: string        // Shipping（発送テンプレ）
  payment: string         // Payment（支払いテンプレ）
  generatedAt: string
}

// ページのステート管理用
export type ListingState = {
  input: ProductInput
  result: GeneratedListing | null
  streamingText: string
  isLoading: boolean
  error: string | null     // 生成エラー（赤）
  saveError: string | null // 保存エラー（黄）
}
