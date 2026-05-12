import { describe, it, expect } from 'vitest'
import { parseNotes } from './parseNotes'

describe('parseNotes – nib size', () => {
  it('中字 → M', () => {
    const r = parseNotes('ペン先14K中字')
    expect(r.nibSize).toBe('M')
    expect(r.nibLabel).toBe('Medium (M)')
  })

  it('細字 → F', () => {
    expect(parseNotes('細字・美品').nibSize).toBe('F')
  })

  it('極細 → EF', () => {
    expect(parseNotes('極細ニブ').nibSize).toBe('EF')
  })

  it('中細 → MF (中字より先にマッチ)', () => {
    expect(parseNotes('中細ニブ').nibSize).toBe('MF')
  })

  it('太字 → B', () => {
    expect(parseNotes('太字').nibSize).toBe('B')
  })

  it('極太 → BB', () => {
    expect(parseNotes('極太ペン先').nibSize).toBe('BB')
  })

  it('ニブ記載なし → null', () => {
    expect(parseNotes('インク残量少').nibSize).toBeNull()
  })
})

describe('parseNotes – condition flags', () => {
  it('インク残量少 → LOW_INK: true', () => {
    const r = parseNotes('インク残量少・中字・付属品なし')
    expect(r.conditionFlags.LOW_INK).toBe(true)
  })

  it('付属品なし → NO_ACCESSORIES: true', () => {
    const r = parseNotes('インク残量少・中字・付属品なし')
    expect(r.conditionFlags.NO_ACCESSORIES).toBe(true)
  })

  it('箱なし → NO_ACCESSORIES: true', () => {
    expect(parseNotes('箱なし').conditionFlags.NO_ACCESSORIES).toBe(true)
  })

  it('箱あり → BOX_INCLUDED: true', () => {
    expect(parseNotes('箱あり').conditionFlags.BOX_INCLUDED).toBe(true)
  })

  it('傷あり → HAS_SCRATCHES: true', () => {
    expect(parseNotes('傷あり').conditionFlags.HAS_SCRATCHES).toBe(true)
  })

  it('動作確認済 → TESTED_WORKING: true', () => {
    expect(parseNotes('動作確認済').conditionFlags.TESTED_WORKING).toBe(true)
  })

  it('何もなし → すべて false', () => {
    const r = parseNotes('外観美品')
    expect(r.conditionFlags.LOW_INK).toBe(false)
    expect(r.conditionFlags.NO_ACCESSORIES).toBe(false)
    expect(r.conditionFlags.HAS_SCRATCHES).toBe(false)
  })
})

describe('parseNotes – hasNegative', () => {
  it('LOW_INK があれば hasNegative: true', () => {
    expect(parseNotes('インク残量少').hasNegative).toBe(true)
  })

  it('NO_ACCESSORIES があれば hasNegative: true', () => {
    expect(parseNotes('付属品なし').hasNegative).toBe(true)
  })

  it('HAS_SCRATCHES があれば hasNegative: true', () => {
    expect(parseNotes('傷あり').hasNegative).toBe(true)
  })

  it('ネガティブなし → hasNegative: false', () => {
    expect(parseNotes('動作確認済・箱あり').hasNegative).toBe(false)
  })
})