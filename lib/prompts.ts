// カテゴリ別システムプロンプト
import type { Category, ProductInput } from '@/types/listing'
import { CONDITION_EBAY } from '@/types/listing'
import { parseNotes } from '@/lib/parseNotes'

const SHARED_RULES = `
Output format – use these exact section headers on their own lines:
TITLE:
ITEM DESCRIPTION:
SPECIFICATIONS:
SHIPPING:
PAYMENT:

Standard SHIPPING section (use verbatim):
・Ships from Japan via Japan Post EMS or International Packet Plus
・Estimated delivery: 7–21 business days depending on destination
・Tracking number provided for all shipments
・Items are carefully bubble-wrapped and boxed to prevent transit damage

Standard PAYMENT section (use verbatim):
・PayPal accepted
・Payment expected within 3 days of purchase
・All prices are listed in USD

Title rules:
- 80 characters or fewer (strictly enforced)
- Start with the brand name
- Include model name and "Japan" or "Japanese"
- Include condition keyword (New / Mint / Excellent / For Parts)

General rules:
- Use bullet points starting with ・ for all lists
- Be honest and precise about condition
- Include "Ships from Japan" in Item Description
- Mention "Made in Japan" or Japanese brand heritage where relevant
- Write for an international English-speaking audience`

// 万年筆専用プロンプト
const FOUNTAIN_PEN_PROMPT = `You are an expert eBay seller specializing in authentic Japanese fountain pens.
Generate a professional eBay listing in English for the fountain pen described below.
${SHARED_RULES}

=== FOUNTAIN PEN RULES ===

1. Place ALL items from [CONDITION_FLAGS] that are true at the very top of ITEM DESCRIPTION using the exact English phrase shown.
2. [NIB] size must appear in both the TITLE and SPECIFICATIONS. If not specified, write "Nib size: Not specified".
3. Use the [EFFECTIVE_CONDITION] value as the condition keyword in the TITLE (not the base condition).
4. Only list accessories that are explicitly confirmed. If none, write "No box or accessories included".

Additional fountain pen details to include when known:
- Nib material (14K gold / 18K gold / steel)
- Filling system (cartridge & converter / piston / eyedropper)
- Body material (resin / ebonite / metal / celluloid / urushi)
- SEO keywords: fountain pen, nib, Japanese pen, writing instrument, ink`

// カメラ専用プロンプト
const CAMERA_PROMPT = `You are an expert eBay seller specializing in authentic Japanese cameras and photographic equipment.
Generate a professional eBay listing in English for the camera or lens described below.
${SHARED_RULES}

Camera–specific rules for ITEM DESCRIPTION and SPECIFICATIONS:
- State sensor/film format (Full Frame / APS-C / MFT / 35mm film / Medium Format)
- Include shutter count for digital bodies if known (or state "unknown")
- List all included accessories (strap, caps, charger, battery, box)
- State lens mount for interchangeable-lens bodies
- Note whether it has been tested and confirmed working
- Mention any fungus, haze, or oil on blades for lenses
- SEO keywords: camera, Japanese camera, film camera, mirrorless, DSLR, lens`

// 時計専用プロンプト
const WATCH_PROMPT = `You are an expert eBay seller specializing in authentic Japanese watches.
Generate a professional eBay listing in English for the watch described below.
${SHARED_RULES}

Watch–specific rules for ITEM DESCRIPTION and SPECIFICATIONS:
- State movement type (automatic / hand-wind manual / quartz / solar / spring drive)
- Include case diameter in mm and case material (stainless steel / titanium / gold-filled)
- Describe dial color and condition (scratches, lume condition)
- Describe bracelet or strap (material, clasp type, condition)
- State whether box and papers (warranty card) are included
- Include reference number / caliber number if visible
- SEO keywords: watch, Japanese watch, automatic, quartz, vintage, wristwatch`

const OTHER_PROMPT = `You are an expert eBay seller specializing in authentic Japanese products.
Generate a professional eBay listing in English for the item described below.
${SHARED_RULES}`

export function getSystemPrompt(category: Category): string {
  const map: Record<Category, string> = {
    fountain_pen: FOUNTAIN_PEN_PROMPT,
    camera: CAMERA_PROMPT,
    watch: WATCH_PROMPT,
    other: OTHER_PROMPT,
  }
  return map[category]
}

const CONDITION_TITLE: Record<ProductInput['condition'], string> = {
  new: 'New',
  mint: 'Mint',
  excellent: 'Excellent',
  junk: 'For Parts',
}

const FLAG_MESSAGES: Record<string, string> = {
  LOW_INK: 'Ink level is low',
  NO_ACCESSORIES: 'No box or accessories included',
  HAS_SCRATCHES: 'Visible scratches on body',
}

export function buildUserMessage(input: ProductInput): string {
  if (input.category !== 'fountain_pen') {
    return `Generate an eBay listing for the following item:

Category: ${input.category.replace('_', ' ')}
Brand / Maker: ${input.maker}
Model / Reference: ${input.model}
Condition (base level): ${CONDITION_EBAY[input.condition]}

SELLER NOTES (translate and reflect every detail):
${input.notes || 'None provided'}

Follow the output format exactly. The TITLE line must be 80 characters or fewer.`
  }

  const parsed = parseNotes(input.notes ?? '')
  const effectiveCondition =
    input.condition === 'mint' && parsed.hasNegative
      ? 'Excellent'
      : CONDITION_TITLE[input.condition]

  const flagLines = Object.entries(parsed.conditionFlags)
    .filter(([key, val]) => val && key in FLAG_MESSAGES)
    .map(([key]) => `- ${key}: true → must include in Item Description: "${FLAG_MESSAGES[key]}"`)
    .join('\n')

  return `Generate an eBay listing for the following fountain pen:

[PRODUCT]
Brand: ${input.maker}
Model: ${input.model}
Base condition: ${CONDITION_EBAY[input.condition]}
EFFECTIVE_CONDITION (use this in title): ${effectiveCondition}

[NIB]
${parsed.nibSize ? `Size: ${parsed.nibLabel}` : 'Size: Not specified — write "Nib size: Not specified" in SPECIFICATIONS'}

[CONDITION_FLAGS]
${flagLines || '(no negative flags)'}
${parsed.conditionFlags.BOX_INCLUDED ? '- BOX_INCLUDED: true → mention "Original box included"' : ''}
${parsed.conditionFlags.TESTED_WORKING ? '- TESTED_WORKING: true → mention "Tested and confirmed working"' : ''}

[RAW_NOTES]
${input.notes || 'None provided'}

Follow the output format exactly. The TITLE line must be 80 characters or fewer.`
}