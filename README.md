# Bharosa

## Bank rates and mutual fund data

Run the built site through the local Node server below and open [Bank rates & NAV](http://127.0.0.1:8787/#rates). Select Fixed deposits or Savings accounts, search the directory, then select up to two banks. The optional term filter takes whole days. Compare matching customer types, amount slabs and terms. Check the effective date and source verification date separately.

[Data: RateScan.in](https://ratescan.in/) · [API coverage and licence](https://ratescan.in/api/) · [Schema](https://ratescan.in/api/v1/openapi.json). Without a key the public feed covers public-sector FDs. For savings and broader coverage set `RATESCAN_API_KEY` in the server's ignored .env to an authorised commercial key and restart Node. A developer key does not unlock commercial endpoints. No key is sent to the browser or MFapi. The dashboard uses the directory and individual bank records for full slabs. The optional bulk and savings summary actions require commercial access. The summary alone cannot represent every bank.

The Mutual funds tab uses [MFapi](https://www.mfapi.in/) for paginated listings, name search, latest published NAV and date-range history. Confirm the scheme code and plan. An old NAV can belong to an inactive scheme. The provider data is separate from fictional practice. Responses are cached in memory for 15 minutes. Review data rights, permissions and educational-use rules before public deployment.

The private agent persona and five-stage behavioural coaching playbook live in `core/agent-persona.md` and use the `bharosa_practice` and `published_data` client tools. After editing `core/agent-persona.md` or tool schemas, run `node --env-file=.env core/sync-agent.mjs` to update and verify the remote ElevenLabs agent. (For older agents missing only the market tool, `core/connect-market.mjs` also remains available.) New agents provisioned with `core/agent.mjs` load `core/agent-persona.md` automatically. Voice summaries limit the number of records. Use the dashboard for full details.

## Run the live voice agent

Use Node 24.5+ with npm, Python 3.11+ available as `python` for savings calculations, and a browser with a microphone. From the repository root in PowerShell, run

```powershell
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

In the local `.env`, set **ELEVENLABS_API_KEY** and **ELEVENLABS_AGENT_ID** for the same ElevenLabs workspace. Get access to the existing private Bharosa agent from the team. Never commit credentials. Live voice uses the agent’s configured model and voice. No separate ChatGPT key is needed.

```powershell
npm run build
node --env-file=.env core/server.mjs
```

Open [Bharosa on localhost](http://127.0.0.1:8787/), select **Start voice conversation** and allow the microphone. Use fictional examples only. Audio goes to ElevenLabs and calls may use credits. Select **End voice call** when finished. Stop the server with Ctrl+C.

[Agent setup, test scripts and troubleshooting](core/README.md#live-elevenagents) · [Environment template](.env.example)

[Start here for the UX handoff, conversation scripts and screenshots](docs/handoff/START-HERE.md)

[Local text and optional voice practice](core/README.md) · [Environment template](.env.example)

**Core prototype update** — [Run the AI coach and tests](core/README.md). The personalised path now requires a model for discovery, interpretation, planning and teach-back. The original five-hour brief below describes the fixed practice baseline. Its manual fallback, one-label model contract and two-ending limit apply to that baseline. In coaching, Meera's two prices stay fixed and the model selects a separate follow-up exercise. The Paytm surface and mobile integration remain proposed.

**Can I count on ₹10,000 when my course fee is due?** A short, fictional rehearsal for people who trust FDs or gold and feel unsure about mutual funds. Paytm Build for India AI Hackathon · Investments & Wealth · Team IDK

Round 1 called this **BeforeInvest**. Use **Bharosa** in the demo. This repo starts with the team's design and build brief. No app has been shipped in this handoff.

## Why we ask “Why?”

> “Your personal experiences with money make up maybe 0.00000001% of what’s happened in the world, but maybe 80% of how you think the world works.”
>
> — Morgan Housel, *The Psychology of Money*, chapter 1, “No One’s Crazy”

Housel’s numbers illustrate an idea, not a measured statistic. A saver who remembers a family loss and one who remembers a boom might both tap **Hold**. What does each expect to happen next?

**Our pitch** — “Two people can make the same decision for completely different reasons. Bharosa asks why, lets them correct our interpretation and gives each a chance to test their belief without risking a rupee.”

Keep the outcomes fixed. Adapt the question. [Research and the hypothesis we still need to test](docs/evidence.md).

## Start now · five hours

| Owner | Start here | First deliverable |
|---|---|---|
| Sujit Gopi · UI/UX | [Screen script](docs/screens.md) | Click through one mobile flow with the exact examples below. Include exit, replay and a clear practice label. |
| Navdeep · core | [Decision contract](docs/core.md) | Return a reason ID from a sentence, let the saver correct it, calculate both paths and select a question. |
| Haritha · integration, content and validation | [Demo and acceptance checks](docs/demo.md) | Connect the UI to the core, run both scripts side by side, own the evidence, fallback and pitch. |

**First five minutes together** — agree on one stack already familiar to the team, who owns the app shell (proposed Haritha), and the interface below. Use separate branches and file boundaries. No dependency on real accounts or a broker.

| Elapsed | Checkpoint |
|---|---|
| 0–45 min | UI has Meera’s choice, core has fixed outputs, integration has mock data. |
| 45–120 min | One end-to-end path works. Freeze field names. |
| 120–180 min | Same hold decision, two different reasons. Add correction, unclear input and fund-pick fallback. |
| 180–240 min | Check phone layout, amounts and teach-back. Try with two volunteers if available. Record gaps honestly. |
| 240–300 min | Freeze features. Rehearse, record backup, check submission rules and submit with time to spare. |

## The one demo worth finishing

An optional card after a completed payment asks **“Would ₹10,000 still cover a bill next month?”** Anyone can dismiss it. No transaction data is needed. Meera's fictional fund falls to ₹8,200. Two people both press **Hold**. One says “It always comes back.” The other says “It could fall further.” Show the same ₹9,500 and ₹7,600 endings to both. Ask the first about certainty and the second about the remaining shortfall. Check understanding on a new amount. Offer to learn how funds work, replay or leave.

**Critical promise** — never mark a saver wrong for preferring their FD. A person who realises the fee could be short and decides to wait has learned something valuable.

## What the judges should see

| Criterion | On-screen proof |
|---|---|
| Innovation | Same tap, different reasoning, different checks. Let a judge correct the interpretation. |
| Feasibility | One versioned story, fixed arithmetic, limited language task and manual fallback. |
| Impact | An unseen question tests learning. A proposed controlled pilot measures voluntary first purchases and comprehension separately. |
| Execution | A complete phone journey with replay, failure handling and no money at stake. |
| Relevance | Begin with the bill an FD saver actually worries about, inside a proposed optional Paytm experience. |

**Cut first** — dashboards, voice, login, live prices, extra stories, streaks and real investment links. Keep a second language only if reviewed. No recommendations, return promises, real orders or claims of SEBI approval.

## Grab what you need

- [Round 1 context, why someone would open this and three fictional cases](docs/story.md)
- [Eight replay responses](examples/replays.json) and [14 language cases](examples/interpretation.json) for parallel development
- [Sources, small usability test, proposed pilot and compliance boundaries](docs/evidence.md)
- [One-slide explanation for judges · 1920 × 1080](docs/assets/two-learners.png)

![Two people choose hold. Belief in guaranteed recovery leads to a certainty check. Awareness of a possible further decline leads to a shortfall calculation. Both see the same prices.](docs/assets/two-learners.png)

## Work together

Clone https://github.com/NavadeepDj/Bharosa.git then create separate branches from main. Suggested split is ui/screens for Sujit Gopi, core/replay for Navdeep and integration/demo for Haritha. Haritha owns shared dependencies and routing. Agree on the host framework and folder boundaries in the first sync. Keep the JSON keys stable, merge the shell early and integrate the first path before adding polish. If direct write access is unavailable, use a fork and pull request. This repository is public. Keep keys, personal data and participant recordings out of it.
