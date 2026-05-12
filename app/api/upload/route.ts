import { createServiceClient } from '@/lib/supabase'

const BUCKET = 'item-images'

export async function POST(request: Request) {
  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return Response.json({ error: 'FormDataの解析に失敗しました。' }, { status: 400 })
  }

  const file = formData.get('file')
  if (!(file instanceof File)) {
    return Response.json({ error: 'fileフィールドが見つかりません。' }, { status: 400 })
  }

  // 拡張子チェック（画像のみ許可）
  if (!file.type.startsWith('image/')) {
    return Response.json({ error: '画像ファイルのみアップロードできます。' }, { status: 400 })
  }

  const supabase = createServiceClient()
  const ext = file.name.split('.').pop() ?? 'jpg'
  const path = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`

  const arrayBuffer = await file.arrayBuffer()
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, arrayBuffer, { contentType: file.type })

  if (error) {
    return Response.json({ error: `アップロード失敗: ${error.message}` }, { status: 500 })
  }

  const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(path)

  return Response.json({ url: publicUrl })
}
