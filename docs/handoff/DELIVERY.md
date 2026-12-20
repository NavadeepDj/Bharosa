# Engineering, demo and validation

[Brief](START-HERE.md) · [Stories](STORIES.md) · [Frames](SCREENS.md)

## What the designer can rely on

| Area | Source in this bundle | Current boundary |
|---|---|---|
| Landing and masthead | src/App.tsx, src/index.css, src/studio.css | Merged design uses a vinyl story preview. Working draft changes headline to ₹500 and shows a coach link only when /config reports a model. |
| Local exercise | src/components/BharosaRehearsal.tsx, src/lib/bharosa-core.ts | Client-side rules, manual reasons, correction, fixed questions and retry. Never call this AI. |
| Explorer and glossary | src/components/SavingsVsFundExplorer.tsx, EducationSheets.tsx | Local examples. In the draft ₹500 to ₹50,000, 30 days or 3 years, simple interest, invented fund changes. Keep separate from quote tools. |
| AI conversation | core/coach.mjs, conversation.mjs, model.mjs | Server uses a Chat Completions service with whitelisted JSON responses. It chooses concerns, lessons and checks. Displayed wording is bounded. The open conversation in the scripts is a design goal. |
| Evidence and tools | core/evidence.mjs, savings.mjs, interest.py | Reviewed-in-code snippets, source links, opt-in historical illustration, two savings page parsers. Python computes fixed lump-sum illustrations. Live FD, gold, CPI or investment feeds are absent. |
| Voice | core/practice.html, practice.js, voice.mjs | Separate local page. Optional ElevenLabs clip transcription and spoken prompts. No always-on listening, voice cloning or continuous calling. |
| State | core/server.mjs | One active local session per server. A second start replaces the first. Use sequential demos or two isolated processes for comparisons. Public bank rates cache for one hour. No learner history across sessions. |

## Run the draft locally

From the package root use Node 24.5+ and Python 3.11+. Run npm ci, npm run build and node --test core/*.test.mjs. Follow [core setup](../../core/README.md) for an ignored local .env. Use fictional scripts only. Start node --env-file=.env core/server.mjs and open http://127.0.0.1:8787/ for the built home or /coach for the guided demo. The separate npm run dev Vite server has no configured coach proxy. A standalone frontend should not imply live coaching.

The included draft built successfully and all 43 automated tests passed. The recording test simulates Exit and checks navigation home, microphone shutdown and no upload. Retest with real devices and configured providers before showing this as validated. The fresh PNGs cover the merged homepage only.

The app uses POST /config for capability flags. POST /start returns an id with prompt and optional choices. Supply X-Session for /answer (plain text or option ID), /listen (audio), /speak (current narration), and /exit. Responses may include cards, outcome, source, label, prompt, options, status or message. Never inject arbitrary generated HTML. A missing option means a text turn. A terminal status ends the session. Disable duplicate sends and ignore late responses. The server is local-development only.

Keep keys out of browser bundles. Do not send interview transcripts, identity, balances or payment history to an unapproved model. Third-party services can retain submitted data. The review in [evidence](../evidence.md) remains necessary before any deployment. Source all real figures and show the period, assumptions and last check. A live slice lookup succeeded in development. SBI retrieval failed. Do not hardcode a substitute.

## Make these decisions together

- **Sujit / UI** owns the visual system, responsive frames, copy hierarchy, keyboard behaviour and error states. Supply mobile and desktop prototypes plus a tap map.
- **Navadeep / core** owns model routing, mathematical truth, response validation, provider limits and fixtures. Confirm which structured fields the final cards need.
- **Haritha / integration** connects the screens and server, checks claims and rehearses failure cases. Keep a backup recording labelled as a recording.
- Agree whether to embed the conversation in React or route to the separate server page. The proposed integrated conversation, numeric evidence rows, date toggle, correction history, transcript editing across turns and dynamic menu shortcuts need explicit implementation. Keep the old practice path reachable.

## A 90-second demo

| Time | Show | What it proves |
|---|---|---|
| 0–12s | A saver asks “If I need it tomorrow, can I get it back?” | Relevance to someone who might never open an investment app. |
| 12–28s | Clarify value versus access. Let a judge correct the interpretation. | A person controls the meaning. |
| 28–45s | Choose one sourced card or fictional comparison. Show assumptions, amount and timing. | Traceable calculations and a useful answer. |
| 45–67s | Hold twice, with “It always comes back” and “It could fall further”. Show unchanged ₹9,500 and ₹7,600 and different checks. | Adaptive questioning with stable arithmetic. Use the [comparison slide](../assets/two-learners.png) for the second path if needed. |
| 67–82s | Ask the judge for the gap on ₹5,000 versus ₹4,700 and whether waiting guarantees recovery. | Transfer beyond memorising the first example. |
| 82–90s | Show correction, replay or Finish. Name the live, scripted and mock parts. | Trust, execution and an honest scope. |

## Usability script and acceptance

1. Show the entry silently. Ask “What do you expect will happen?” Look for fear of a real payment or signup. Do not prompt the participant to invest.
2. Ask them to explore a concern in their own words. Can they identify and correct an incorrect interpretation? Can they choose neither FD nor gold?
3. Show the comparison. Can they identify which amount is fictional, what period it covers and whether a gain is promised? Check the source link, keyboard and text zoom.
4. Test identical Hold outcomes with different questions. Sell twice must still show ₹8,200. Ask whether an unshown result above the starting value is possible.
5. Test voice denial, interrupted recording, transcript correction, model timeout, unavailable rate, advice request, back, replay and exit. Check widths 360, 390, 768 and 1440. Check focus and contrast.
6. Ask the two transfer questions before revealing answers. Count first attempts separately. Ask “What do you still need to check?” Record only aggregate counts with consent.

For judges, separate invitation starts, completion, understanding, correction and voluntary action. The proposed 45-day pilot compares 500 people per arm, fixed versus adaptive coaching, with 30 days for a first completed voluntary purchase and separate comprehension and safety guardrails. This is a hypothesis. A single teammate’s decision is neither a conversion study nor proof of financial benefit. See [pilot and sources](../evidence.md).
