import Anthropic from '@anthropic-ai/sdk'
import { getSystemPrompt, buildUserMessage } from '@/lib/prompts'
import type { ProductInput } from '@/types/listing'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(request: Request) {
  let body: ProductInput

  try {
    body = await request.json() as ProductInput
  } catch {
    return new Response('リクエストの解析に失敗しました。', { status: 400 })
  }

  if (!body.category || !body.maker?.trim() || !body.model?.trim() || !body.condition) {
    return new Response('必須項目（カテゴリ・メーカー・型番・状態）が不足しています。', { status: 400 })
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const response = await client.messages.create({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2048,
          system: getSystemPrompt(body.category),
          messages: [{ role: 'user', content: buildUserMessage(body) }],
          stream: true,
        })

        for await (const event of response) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : '不明なエラー'
        controller.enqueue(encoder.encode(`\n\nERROR:${msg}`))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
