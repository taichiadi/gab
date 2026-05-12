export const revalidate = 3600

export async function GET() {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      next: { revalidate: 3600 },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const data = await res.json() as {
      rates: Record<string, number>
      time_last_update_utc: string
    }

    const usdToJpy = data.rates['JPY']
    if (!usdToJpy || usdToJpy <= 0) throw new Error('JPYレートが取得できません')

    return Response.json({
      usdToJpy,
      fetchedAt: data.time_last_update_utc,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : '不明なエラー'
    return Response.json({ error: message }, { status: 500 })
  }
}