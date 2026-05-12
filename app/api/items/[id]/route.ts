import { createServiceClient } from '@/lib/supabase'
import { calcSaleProfit } from '@/lib/sale-calc'
import type { Item } from '@/types/database'
import type { SaleInput } from '@/types/dashboard'

type PatchBody =
  | { action: 'status'; status: Item['status'] }
  | { action: 'sale'; sale: SaleInput }

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  let body: PatchBody
  try {
    body = await request.json() as PatchBody
  } catch {
    return Response.json({ error: 'リクエストの解析に失敗しました。' }, { status: 400 })
  }

  const supabase = createServiceClient()

  // ── ステータス変更のみ ──
  if (body.action === 'status') {
    const { error } = await supabase
      .from('items')
      .update({ status: body.status })
      .eq('id', id)

    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json({ ok: true })
  }

  // ── 売上記録（sold に変更 + salesテーブルに登録）──
  if (body.action === 'sale') {
    const s = body.sale

    // 商品情報を取得して利益計算
    const { data: item, error: itemError } = await supabase
      .from('items')
      .select('*')
      .eq('id', id)
      .single()

    if (itemError || !item) {
      return Response.json({ error: '商品情報の取得に失敗しました。' }, { status: 404 })
    }

    const calc = calcSaleProfit({
      category: item.category,
      purchasePriceJpy: item.purchase_price,
      salePriceUsd: s.salePriceUsd,
      shippingCostJpy: s.shippingCostJpy,
      exchangeRate: s.exchangeRate,
    })

    const ebayFeeUsd = s.salePriceUsd * (calc.ebayFeeJpy / calc.salePriceJpy)

    // salesテーブルに記録
    const { error: saleError } = await supabase.from('sales').insert({
      item_id: id,
      shop_id: item.shop_id,
      sale_price_usd: s.salePriceUsd,
      sale_price_jpy: calc.salePriceJpy,
      exchange_rate: s.exchangeRate,
      ebay_fee_usd: ebayFeeUsd,
      shipping_cost_jpy: s.shippingCostJpy,
      profit_jpy: calc.netProfitJpy,
      commission_jpy: 0,
      sold_at: s.soldAt,
    })

    if (saleError) return Response.json({ error: saleError.message }, { status: 500 })

    // itemのstatusをsoldに更新
    const { error: updateError } = await supabase
      .from('items')
      .update({ status: 'sold' })
      .eq('id', id)

    if (updateError) return Response.json({ error: updateError.message }, { status: 500 })

    return Response.json({ ok: true, profit: calc.netProfitJpy })
  }

  return Response.json({ error: '不正なactionです。' }, { status: 400 })
}
