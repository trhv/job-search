import { describe, expect, it } from 'vitest'
import { detectTextDirection } from './text-direction'

describe('detectTextDirection', () => {
  it('returns ltr for empty or numeric text', () => {
    expect(detectTextDirection('')).toBe('ltr')
    expect(detectTextDirection('12345 — 67890')).toBe('ltr')
  })

  it('returns ltr for English text', () => {
    expect(detectTextDirection('Tell me about a time you disagreed with a technical decision.')).toBe(
      'ltr',
    )
  })

  it('returns rtl for Hebrew text', () => {
    expect(detectTextDirection('ספר לי על פעם שבה חלקת על החלטה טכנית.')).toBe('rtl')
  })

  it('returns rtl for Hebrew text starting with an English prefix', () => {
    expect(
      detectTextDirection('HR ראשון: "איפה אתה רואה את עצמך בעוד 5 שנים?" — תשובה לראיון'),
    ).toBe('rtl')
    expect(
      detectTextDirection('S (מצב): הצוות רצה להשתמש ב-message queue עבור פיצ\'ר שהיה סינכרוני.'),
    ).toBe('rtl')
  })

  it('returns rtl for Hebrew technical questions with long English terms', () => {
    expect(
      detectTextDirection(
        'ספר על challenge שעמדת בפניו / פרויקט משמעותי שעשית (Workflow Orchestration Engine)',
      ),
    ).toBe('rtl')
  })

  it('returns ltr for mostly English text containing an isolated Hebrew word', () => {
    expect(
      detectTextDirection(
        'Explain how distributed systems handle retries and mention שלום as an example.',
      ),
    ).toBe('ltr')
  })
})
