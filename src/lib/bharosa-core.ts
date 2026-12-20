export type Choice = 'hold' | 'sell'
export type ConfirmedReason = 'certain' | 'uncertain' | 'deadline' | 'skip'
export type InterpretLabel = ConfirmedReason | 'clarify' | 'education'
export type QuestionId = 'recovery' | 'gap' | 'access' | 'compare'

export interface ReplayEnding {
  path: 'rebound' | 'fall'
  value: number
  gap: number
  ifHeld: number
}

export interface ReplayResult {
  scenario: 'meera-v1'
  choice: Choice
  reason: ConfirmedReason
  goal: 10000
  day15: 8200
  endings: [ReplayEnding, ReplayEnding]
  question: QuestionId
}

export interface ReasonMeta {
  id: ConfirmedReason
  confirmSentence: string
  manualLabel: string
  questionId: QuestionId
  prompt: string
  expectedAnswerType: 'yesno' | 'number'
  expectedYesNo?: 'no'
  expectedNumber?: number
  feedback: string
  wrongHint: string
}

export const REASON_META: Record<ConfirmedReason, ReasonMeta> = {
  certain: {
    id: 'certain',
    confirmSentence: 'I think the value must come back.',
    manualLabel: 'Value must come back',
    questionId: 'recovery',
    prompt: 'Does waiting guarantee ₹10,000 by day 30?',
    expectedAnswerType: 'yesno',
    expectedYesNo: 'no',
    feedback: 'No. Even the rebound leaves ₹500 missing.',
    wrongHint: 'Look at the rebound ending: 100 units × ₹95 = ₹9,500, which is still ₹500 below ₹10,000.',
  },
  uncertain: {
    id: 'uncertain',
    confirmSentence: 'I think it could fall further.',
    manualLabel: 'It could fall further',
    questionId: 'gap',
    prompt: 'If held, how much is missing in the lower ending?',
    expectedAnswerType: 'number',
    expectedNumber: 2400,
    feedback: '₹2,400. Subtract ₹7,600 from ₹10,000.',
    wrongHint: '₹7,600 is the amount left in the lower ending. Subtract ₹7,600 from the ₹10,000 goal.',
  },
  deadline: {
    id: 'deadline',
    confirmSentence: 'My concern is when the money arrives.',
    manualLabel: 'When the money arrives',
    questionId: 'access',
    prompt: 'Does selling tell you exactly when the bank will credit you?',
    expectedAnswerType: 'yesno',
    expectedYesNo: 'no',
    feedback: 'No. Check redemption terms separately.',
    wrongHint: 'This simulation shows ₹8,200 locked in on day 15, not when a bank credit arrives.',
  },
  skip: {
    id: 'skip',
    confirmSentence: 'Skip the reason.',
    manualLabel: 'Skip the reason',
    questionId: 'compare',
    prompt: 'Does either held ending cover the full fee?',
    expectedAnswerType: 'yesno',
    expectedYesNo: 'no',
    feedback: 'No. Both values are below ₹10,000.',
    wrongHint: 'Compare both held endings (₹9,500 and ₹7,600) against the ₹10,000 course fee.',
  },
}

const QUESTION_BY_REASON: Record<ConfirmedReason, QuestionId> = {
  certain: 'recovery',
  uncertain: 'gap',
  deadline: 'access',
  skip: 'compare',
}

/**
 * Pure deterministic replay calculation matching examples/replays.json.
 * 100 units × ₹100 (day 0), ₹82 (day 15), ₹95 (rebound) or ₹76 (fall).
 */
export function replay(choice: Choice, reason: ConfirmedReason): ReplayResult {
  const reboundValue = choice === 'hold' ? 9500 : 8200
  const fallValue = choice === 'hold' ? 7600 : 8200

  return {
    scenario: 'meera-v1',
    choice,
    reason,
    goal: 10000,
    day15: 8200,
    endings: [
      {
        path: 'rebound',
        value: reboundValue,
        gap: 10000 - reboundValue,
        ifHeld: 9500,
      },
      {
        path: 'fall',
        value: fallValue,
        gap: 10000 - fallValue,
        ifHeld: 7600,
      },
    ],
    question: QUESTION_BY_REASON[reason],
  }
}

/**
 * Local deterministic interpret(text) matching docs/core.md and examples/interpretation.json.
 * Priority: education > mixed/ambiguous clarify > deadline / uncertain / certain > clarify.
 */
export function interpret(rawText: string): InterpretLabel {
  const text = rawText.slice(0, 160).trim().toLowerCase()
  if (!text) return 'clarify'

  // 1. Advice / real fund pick requests take top priority
  const educationPatterns = [
    /\bwhich\b.*\b(fund|mutual fund|stock|share|scheme)\b/,
    /\brecommend\b/,
    /\bbest\s+(fund|mutual fund|stock|share|scheme)\b/,
    /\bshould i (buy|sell|hold|invest)\b/,
    /\btell me (whether|what) i should\b/,
    /\bpick\s+(a|one|the)\s+(fund|stock)\b/,
  ]
  if (educationPatterns.some((re) => re.test(text))) {
    return 'education'
  }

  // 2. Check signals for deadline, uncertain, certain
  const hasDeadline =
    /\b(bank|credit|account|arrive|arrives|tonight|today|tomorrow|friday|monday|tuesday|wednesday|thursday|saturday|sunday|when will.*(money|cash)|need the money|redemption|payout|settle)\b/.test(
      text,
    )

  const hasNegatedCertainty =
    /\b(not|never|no)\s+(guaranteed|assured|certain|sure|come back|recover)\b/.test(text) ||
    /\bmight never recover\b/.test(text) ||
    /\bdoubt\b/.test(text)

  const hasUncertainSignal =
    hasNegatedCertainty ||
    /\b(could|might|may)\s+(fall|drop|go down|lose|decline)\b/.test(text) ||
    /\bfall further\b/.test(text) ||
    /\blose more\b/.test(text) ||
    /\buncertain\b/.test(text)

  // Explicit question "Will I get it back?" or "Will it be back?" is ambiguous -> clarify
  const isOpenQuestion =
    /^(will|can|could|would)\s+(i|it)\b/.test(text) && !hasDeadline

  const hasCertainSignal =
    !hasNegatedCertainty &&
    !isOpenQuestion &&
    /\b(always\s+(comes?\s+back|recovers?)|must\s+(come\s+back|recover)|guaranteed|assured|definitely\s+(recover|come back))\b/.test(
      text,
    )

  // 3. Mixed beliefs or timing+certainty -> clarify
  const signalCount =
    (hasDeadline ? 1 : 0) + (hasUncertainSignal ? 1 : 0) + (hasCertainSignal ? 1 : 0)

  if (signalCount > 1 || isOpenQuestion) {
    return 'clarify'
  }

  if (hasDeadline) return 'deadline'
  if (hasUncertainSignal) return 'uncertain'
  if (hasCertainSignal) return 'certain'

  return 'clarify'
}

export function parseRupeeInput(raw: string): number | null {
  const cleaned = raw.replace(/[₹,\s]/g, '').replace(/^rs\.?/i, '')
  if (!/^\d+$/.test(cleaned)) return null
  return Number.parseInt(cleaned, 10)
}

export const SAVINGS_COMPARISON = {
  principal: 10000,
  annualRate: 0.03,
  days: 30,
  interest: 24.66,
  total: 10024.66,
  formula: '₹10,000 × 0.03 × 30 / 365 = ₹24.66',
}
