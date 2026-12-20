# Bharosa • UX handoff for Sujit

**Design the first conversation a cautious saver feels comfortable having about investing.** Give them a way to ask a question in their own words, see evidence they can check, try a decision with fictional money and explain what they learned. They can leave at any point.

[Conversation scripts](STORIES.md) · [Screen and interaction spec](SCREENS.md) · [Delivery and test plan](DELIVERY.md) · [Desktop capture](desktop.png) · [Mobile capture](mobile.png)

## Which version are we designing from?

| Reference | What it represents |
|---|---|
| [Main at 1cbe311](https://github.com/NavadeepDj/Bharosa/tree/1cbe311) | Sujith8257’s PR #2 merged after the Q&A in PR #1. The two PNGs in this folder are fresh full-page Chrome captures at 1366 and 390 CSS pixels, rendered from that precise commit with reduced motion. |
| Older .impeccable/review screenshots and DESIGN.md | Historical blue screenshot and teal design directions. The running React app uses cream, black, peach, lilac and lime. Follow the recent captures for visual continuity. |
| Local core/replay checkpoint 6fd3af6 | Adds the model-backed coach, voice adapters, public bank lookup and Python calculator. The self-guided React experience and agent have separate implementations. |
| Draft on core/replay | The ₹500 headline, preview, comparison controls and conditional coach entry are experiments. The captures intentionally show the earlier merged version. |
| Proposed experience below | A design brief for the next iteration. It has not been user-tested or implemented end to end. |

## How the idea evolved

1. **The problem.** Paytm’s Investments & Wealth challenge asks what moves people who trust FDs or gold from saving to investing. The audience also includes graduates who have only used a bank account. A question about a payment due tomorrow can feel more relevant than opening an investing app.
2. **BeforeInvest became Bharosa.** The first proof was a fee due in 30 days. Two people press Hold. One assumes the fund must recover, the other knows it can fall. The prices stay identical. Each gets a different question.
3. **A first saver changed the starting point.** In the [40-question case file](../../harithas-first-time-investor-qa.md), ₹500 could buy something today. A ₹100 loss has personal meaning. An FD feels understandable because its terms are known. She wants to see an example, challenge the explanation and try again. The file includes authored answers. Treat it as design material, never as 40 interviews, verified testimony or permission to use someone’s identity.
4. **The AI requirement changed the core.** A fixed quiz can deliver Meera’s story. The agent’s distinct job is to understand a new explanation, surface uncertainty, invite correction, choose relevant evidence and assess a fresh explanation. If the model disappears, that coaching stops. The self-guided exercise stays labelled and accessible.
5. **The goal widened.** Loss is only one concern. Some savers want to understand growth, inflation, a withdrawal deadline, where fund units come from or how to begin. Start with their concern. The simulation is one possible response.
6. **A credible finish.** Show what changed in the learner’s understanding and what they still want to check. Someone deciding to keep money accessible has made a legitimate choice. A voluntary first investment is a longer-term outcome, never an obligation to the team.

## Critical review of the merged UI

| Keep | Change | Why |
|---|---|---|
| Bold type, rupee figures, editorial vinyl motif, warm paper and clear buttons | Let the first viewport ask a personal question. Move the record sleeve into an optional story preview. | Today the visitor must identify with Meera before they can explore their own concern. |
| Hold and Sell with equal visual weight, correction, replay and Exit | Offer a guided route and a clearly labelled self-guided route. Share one design language. | The self-guided React rules and the separate server coach otherwise look like unrelated products. |
| Two ending cards and fixed fee | Align due date, available amount and shortfall. Separate bank timing. | A rebound can feel like success even when ₹500 is missing. |
| Calculator controls | Offer smaller amounts, consistent periods, clear assumptions and both gain and loss. | The merged comparison begins at ₹5,000. The original three-year view lacks a numerical fund comparison. |
| Learner stories and research | Put these behind “Why this question?” or “About Bharosa”. | Case labels can reveal answers or make a learner feel classified. |
| Manual correction and education sheets | Present the next useful fact inline with its source and a return action. | The person should never lose their question while learning a term. |

## The behavioural design contract

Use the experience insight from Morgan Housel’s *The Psychology of Money* and the research in [evidence](../evidence.md) as inspiration for original writing. Never imitate a public figure’s voice or present a diagnosis. Ask what happened in this situation. Avoid inferring beliefs from age, family, bank, action or background.

- **Experience shapes expectations.** “When you say ‘get it back’, do you mean the amount or when it reaches your bank?”
- **People value flexibility.** Show the use of cash today alongside possible growth. Remove language like “idle money” and “only earns”.
- **Loss and recovery have different bases.** Use a simple amount before a percentage. Explain what changed, then pause.
- **A good decision can have a bad outcome.** Never grade Hold, Sell, a savings preference or willingness to invest. Check the explanation.
- **Make uncertainty visible.** Distinguish fictional illustrations, published rates, historical examples and forecasts. Never imply a probability from two examples.

## How to use this package

Start with the two captures. Read the first two scripts aloud. Draw the mobile flows in SCREENS, then use DELIVERY to check each state with engineering. The repository’s [original brief](../../README.md), [screen script](../screens.md), [story](../story.md), [core contract](../core.md), [judge demo](../demo.md), [research](../evidence.md), [slide](../assets/two-learners.png), [fixtures](../../examples/replays.json) and [engine setup](../../core/README.md) are included for context. The handoff takes precedence for proposed UX. The code determines current behaviour.

Internal team material. Keep personal interview details out of public mockups. Use fictional names and invented sentences for demos.
