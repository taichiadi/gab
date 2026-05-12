// 為替レート取得APIルート
// APIキーをサーバーサイドで保持し、クライアントに公開しない
// Next.jsのrevalidateで1時間キャッシュする

export async function GET() {
  const appId = process.env.OPEN_EXCHANGE_RATES_APP_ID

  if (!appId) {
    return Response.json(
      { error: 'OPEN_EXCHANGE_RATES_APP_IDが設定されていません。' },
      { status: 500 }
    )
  }

  try {
    const res = await fetch(
      `https://openexchangerates.org/api/latest.json?app_id=${appId}&symbols=JPY`,
      { next: { revalidate: 3600 } }
    )

    if (!res.ok) {
      throw new Error(`為替APIエラー: ${res.status}`)
    }

    const data = await res.json() as { rates: { JPY: number }; timestamp: number }

    return Response.json({
      usdToJpy: data.rates.JPY,
      fetchedAt: new Date(data.timestamp * 1000).toISOString(),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : '不明なエラー'
    return Response.json({ error: message }, { status: 500 })
  }
}
