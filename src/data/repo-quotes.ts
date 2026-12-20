export interface RepoQuote {
  quote: string
  source: string
  context: string
}

export const REPO_QUOTES = {
  heroQuestion: 'Can I count on ₹10,000 when my course fee is due?',
  inviteHeadline: 'Would ₹10,000 still cover a bill next month?',
  inviteSubcopy: 'Try a story with imaginary money. No sign-up.',
  criticalPromise:
    'Never mark a saver wrong for preferring their FD. A person who realises the fee could be short and decides to wait has learned something valuable.',
  firstConversion:
    'The first conversion is agreeing to try a story. Someone who trusts a fixed deposit already has a way to save. Asking them to become an investor before they have a question is a poor invitation. Ask about money they might need on a date. Give them an answer they can use even if they never open an investing account.',
  whyConsiderFund:
    'A fund can participate in the growth of businesses. Prices can also fall. Time does not guarantee recovery. This exercise deliberately explores a bad month. It cannot establish how often funds rise, or whether anyone should switch from an FD.',
  sebiSurvey:
    'In SEBI’s Investor Survey 2025, 74% of non-investors reported complexity or information gaps and 73% reported risk or return concerns.',
  sebiDetail:
    'All-India table base: 44,746 responses (Table 7.1, printed pp. 44–45). 34% reported fear of losing money due to market risks.',
  psychologyAnchor:
    'Malmendier and Nagel (2011) link experienced returns to risk taking; Morgan Housel’s The Psychology of Money (Chapter 1) illustrates how different financial histories shape beliefs.',
  leaveWithFact:
    'The value on a specific date can be lower than you need. The time to receive cash is a separate question.',
  howFundWorks:
    'A fund pools money. Shares can gain or lose value. Before exploring a real fund, check its risk label, costs and redemption terms.',
  educationRefusal:
    'We can explain how funds work. We can’t pick one for you.',
  disclaimer:
    'These are made-up examples. They don’t predict returns.',
} as const

export const THREE_CASES = [
  {
    id: 'A',
    name: 'Meera',
    belief: 'Believes the original value is assured',
    quote: '“I’ll wait. It always comes back.”',
    choice: 'Hold',
    followUp: 'Asks whether waiting guarantees ₹10,000 by day 30.',
    lesson: 'Distinguishes a possible recovery (₹9,500) from a guaranteed one.',
  },
  {
    id: 'B',
    name: 'Ravi',
    belief: 'Understands downside and chooses the same button',
    quote: '“I know it might fall more. I want to see what that means for the fee.”',
    choice: 'Hold',
    followUp: 'Asks him to calculate the ₹2,400 shortfall in the ₹7,600 ending.',
    lesson: 'Same tap, different reasoning, different check—no warning about a belief he never expressed.',
  },
  {
    id: 'C',
    name: 'Farah',
    belief: 'Worried about when cash arrives',
    quote: '“I sold, so will the money be in my bank tonight?”',
    choice: 'Sell',
    followUp: 'Splits the question into “How much?” (₹8,200) and “When?” (redemption terms).',
    lesson: 'Distinguishes locking in a sale price from receiving money in a bank account.',
  },
] as const
