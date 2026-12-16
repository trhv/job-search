const RTL_CHAR_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g
const LTR_CHAR_RE = /[A-Za-z]/g

/**
 * Detects whether text should be rendered RTL or LTR.
 * Uses a 30% RTL letter threshold so Hebrew/Arabic technical text containing
 * English terms or prefixes (e.g. "HR ראשון:", "S (מצב):") still flows RTL.
 */
export function detectTextDirection(text: string): 'rtl' | 'ltr' {
  const rtlMatches = text.match(RTL_CHAR_RE)
  if (!rtlMatches || rtlMatches.length === 0) {
    return 'ltr'
  }

  const ltrMatches = text.match(LTR_CHAR_RE)
  const ltrCount = ltrMatches ? ltrMatches.length : 0
  const rtlCount = rtlMatches.length

  return rtlCount / (rtlCount + ltrCount) >= 0.3 ? 'rtl' : 'ltr'
}
