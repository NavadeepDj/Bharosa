# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Cautious Indian savers who trust fixed deposits (FDs), gold, or idle savings accounts and feel unsure about mutual funds—specifically when thinking about whether money will cover a real-world bill on a due date.

## Product Purpose

Bharosa is an educational, fictional rehearsal experience ("Can I count on ₹10,000 when my course fee is due?") that helps cautious savers understand how mutual funds work compared to keeping money idle in savings—without advisory claims, real money, or marking FD preference wrong.

Success means a visitor understands both sides honestly: why someone might consider a fund (participating in business growth) alongside short-term downside risk, the difference between value on a date and bank settlement timing, and can transfer that understanding to an unseen ₹5,000 bill check.

## Positioning

Unlike generic investing apps that push sign-ups or promise returns, Bharosa starts with a concrete bill question, pairs a fictional ₹24.66 simple-interest savings comparison with Meera's two-path fund replay (₹9,500 rebound vs. ₹7,600 fall), and adapts its follow-up check to the learner's own stated reasoning (`certain`, `uncertain`, `deadline`, `clarify`, `education`, or `skip`) while letting them correct the interpretation at any time.

## Operating Context

- Combined educational landing page + embedded 6-screen interactive Meera rehearsal (`invite` → `decision` → `reason/confirm` → `replay` → `explain it back` → `finish/how a fund works`).
- Built with React, Vite, Tailwind CSS, and shadcn/ui components.
- Runs completely client-side with deterministic local `interpret(text)` and `replay(choice, reason)` logic matching `examples/interpretation.json` and `examples/replays.json`, plus manual reason selection and skip fallbacks.

## Capabilities and Constraints

- **Practice • fictional money** and **Exit** remain visible and accessible throughout the interactive rehearsal.
- **Non-advisory & SEBI-safe**: Never choose a fund, rank securities, recommend timing, prescribe a personal allocation, calculate a readiness score, promise returns, or claim SEBI approval.
- **No real money or PII**: No sign-up, no real orders, no external broker links, no persistent free-text storage, and no transaction history.
- **Exact repo quotes & math**:
  - Fictional savings comparison: `₹10,000 × 0.03 × 30 / 365 = ₹24.66` simple-interest savings (explicitly labelled as fictional, not an FD quote).
  - Meera's scenario (`meera-v1`): 100 units, Day 0 ₹10,000 → Day 15 ₹8,200 (down 18%); Day 30 endings: ₹9,500 rebound (₹500 short) and ₹7,600 fall (₹2,400 short) if held, or ₹8,200 (₹1,800 short) if sold.
  - Transfer check: ₹5,000 bill due today, units worth ₹4,700 (₹300 missing; waiting does not guarantee full recovery).
- **Preserve repo quotes**: Include verbatim quotes from `README.md`, `docs/story.md`, `docs/screens.md`, `docs/core.md`, and `docs/evidence.md`.

## Brand Commitments

- Name: **Bharosa** (Round 1: BeforeInvest; Paytm Build for India AI Hackathon · Investments & Wealth · Team IDK).
- Surface cues from `docs/screens.md`: quiet off-white surface, deep teal type, warm illustration (`docs/assets/two-learners.png`), words alongside colours, no trading graphs or confetti, 48 px tap targets, accessible focus states.

## Evidence on Hand

- `docs/assets/two-learners.png`: 1920 × 1080 illustration showing two learners choosing Hold with different reasoning.
- `docs/evidence.md`: SEBI Investor Survey 2025 citation (74% complexity/information gaps, 73% risk/return concerns, 34% fear of losing money due to market risks; base 44,746 responses) and Malmendier & Nagel (2011) research anchor.
- `examples/interpretation.json`: 14 illustrative text classification cases.
- `examples/replays.json`: All 8 deterministic replay payloads.
- No live model API key or backend is required; local rule-based `interpret(text)` + manual selection handles all 14 cases cleanly.

## Product Principles

1. **Never mark a saver wrong for preferring their FD**: Principal certainty is a rational preference, not failed comprehension.
2. **Same tap, different reasoning, different checks**: The interactive core proves that two people making the same choice need different follow-up questions based on why they chose it.
3. **Honest comparison over hype**: Show both why funds exist (participating in business growth) and why short-term dates carry shortfall risk, side-by-side with idle savings.
4. **Always offer a clear exit and correction**: Users can correct any interpretation ("Did you mean…?"), choose manually, skip, replay, or exit without friction.

## Accessibility & Inclusion

- Fit 360 px mobile width cleanly alongside desktop layouts, support text enlargement, visible keyboard focus, at least 48 px tap targets for interactive controls, and words alongside colours (never colour alone for meaning).
