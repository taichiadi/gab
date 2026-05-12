import { createServiceClient } from '@/lib/supabase'
import type { Item } from '@/types/database'

// 商品一覧取得
export async function GET() {
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }
  return Response.json(data)
}

// 商品登録
type PostBody = {
  name: string
  category: string
  purchasePrice: number
  condition: Item['condition']
  description?: string
  images?: string[]
}

export async function POST(request: Request) {
  let body: PostBody
  try {
    body = await request.json() as PostBody
  } catch {
    return Response.json({ error: 'リクエストの解析に失敗しました。' }, { status: 400 })
  }

  if (!body.name?.trim() || !body.category || !body.condition) {
    return Response.json({ error: '必須項目が不足しています。' }, { status: 400 })
  }

  const supabase = createServiceClient()

  // GAB直販のshop_idを取得
  const { data: shop, error: shopError } = await supabase
    .from('shops')
    .select('id')
    .eq('name', 'GAB直販')
    .single()

  if (shopError || !shop) {
    return Response.json({ error: '店舗情報の取得に失敗しました。' }, { status: 500 })
  }

  const { data, error } = await supabase
    .from('items')
    .insert({
      shop_id: shop.id,
      name: body.name,
      category: body.category,
      purchase_price: body.purchasePrice,
      condition: body.condition,
      description: body.description ?? null,
      images: body.images ?? [],
      status: 'draft',
    })
    .select()
    .single()

  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }
  return Response.json(data)
}
