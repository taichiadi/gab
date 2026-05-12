export type NibSize = 'EF' | 'F' | 'MF' | 'M' | 'B' | 'BB' | null

export type ConditionFlags = {
  LOW_INK: boolean
  NO_ACCESSORIES: boolean
  BOX_INCLUDED: boolean
  HAS_SCRATCHES: boolean
  TESTED_WORKING: boolean
}

export type ParsedNotes = {
  nibSize: NibSize
  nibLabel: string | null
  conditionFlags: ConditionFlags
  hasNegative: boolean
}

const NIB_LABEL: Record<NonNullable<NibSize>, string> = {
  EF: 'Extra Fine (EF)',
  F: 'Fine (F)',
  MF: 'Medium Fine (MF)',
  M: 'Medium (M)',
  B: 'Broad (B)',
  BB: 'Double Broad (BB)',
}

export function parseNotes(notes: string): ParsedNotes {
  // Nib size — check MF/中細 before M/中字 to avoid partial match
  let nibSize: NibSize = null
  if (/極細|EF/.test(notes)) nibSize = 'EF'
  else if (/中細|MF/.test(notes)) nibSize = 'MF'
  else if (/細字|細め|(?<![中極])F(?![A-Z])/.test(notes)) nibSize = 'F'
  else if (/中字|(?<![A-Z])M(?![A-Z])/.test(notes)) nibSize = 'M'
  else if (/極太|BB/.test(notes)) nibSize = 'BB'
  else if (/太字|(?<![A-Z])B(?![A-Z])/.test(notes)) nibSize = 'B'

  const conditionFlags: ConditionFlags = {
    LOW_INK: /インク残量少|インク少|インク残/.test(notes),
    NO_ACCESSORIES: /付属品なし|箱なし|アクセサリなし/.test(notes),
    BOX_INCLUDED: /箱あり|ケースあり/.test(notes),
    HAS_SCRATCHES: /傷あり|キズ|きず|スレあり/.test(notes),
    TESTED_WORKING: /動作確認済|動作確認OK|動作OK/.test(notes),
  }

  const hasNegative =
    conditionFlags.LOW_INK ||
    conditionFlags.NO_ACCESSORIES ||
    conditionFlags.HAS_SCRATCHES

  return {
    nibSize,
    nibLabel: nibSize ? NIB_LABEL[nibSize] : null,
    conditionFlags,
    hasNegative,
  }
}