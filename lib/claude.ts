// 注：英文生成の実装は lib/prompts.ts と app/api/generate-listing/route.ts に移動しました
// このファイルはAnthropicクライアントの共有インスタンスのみ提供します

import Anthropic from '@anthropic-ai/sdk'

export const anthropicClient = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})
