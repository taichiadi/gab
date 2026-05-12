import { createServiceClient } from '@/lib/supabase'
import type { GeneratedListing, ProductInput, Condition } from '@/types/listing'
import type { Item } from '@/types/database'

type SaveItemRequest = {
  input: ProductInput
  result: GeneratedListing
}

// Conditionをitemsテーブルのconstraintに合わせて変換
function toDbCondition(c: Condition): Item['condition'] {
  const map: Record<Condition, Item['condition']> = {
    new: 'new',
    mint: 'like_new',
    excellent: 'good',
    junk: 'poor',
  }
  return map[c]
}

export async function POST(request: Request) {
  let body: SaveItemRequest

  try {
    body = await request.json() as SaveItemRequest
  } catch {
    return Response.json({ error: 'リクエストの解析に失敗しました。' }, { status: 400 })
  }

  const supabase = createServiceClient()

  // GAB直販のshop_idを取得
  const { data: shop, error: shopError } = await supabase
    .from('shops')
    .select('id')
    .eq('name', 'GAB直販')
    .single()

  if (shopError || !shop) {
    return Response.json(
      { error: '店舗情報の取得に失敗しました。Supabaseのshopsテーブルを確認してください。' },
      { status: 500 }
    )
  }

  const { data, error } = await supabase
    .from('items')
    .insert({
      shop_id: shop.id,
      name: `${body.input.maker} ${body.input.model}`,
      name_en: body.result.title,
      brand: body.input.maker,
      category: body.input.category,
      condition: toDbCondition(body.input.condition),
      purchase_price: 0,              // draft保存時は0。後でダッシュボードから更新する
      description: body.input.notes || null,
      description_en: [
        body.result.itemDescription,
        body.result.specifications,
      ].join('\n\n'),
      status: 'draft',
    })
    .select('id')
    .single()

  if (error) {
    return Response.json({ error: `保存に失敗しました: ${error.message}` }, { status: 500 })
  }

  return Response.json({ id: data.id })
}
