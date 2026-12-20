# Bharosa engine

## Live ElevenAgents

Follow the [root quickstart](../README.md#run-the-live-voice-agent). The React homepage requests a signed connection from the local Node server. The browser registers the financial tools, so testing from an ElevenLabs dashboard alone cannot exercise the full flow.

### Account setup

1. In ElevenLabs, use a workspace that has access to the private Bharosa agent. Copy its agent ID from the dashboard into `ELEVENLABS_AGENT_ID`. Use your own authorised workspace key in `ELEVENLABS_API_KEY` with permission to access the agent and request signed URLs. Keep both in the root .env. Never use a VITE_ prefix.
2. Only for a new workspace without an agent, set the key with agent creation permissions, leave the ID blank and run `node --env-file=.env core/agent.mjs` once. This creates a remote agent. Copy the printed ID assignment into .env. Do not run this for an existing team agent.
3. Run the build and server commands in the quickstart. Restart Node after .env changes. Rebuild after frontend edits. Keep this development server on loopback.

### Check it

- Run `node --test core/*.test.mjs` for automated checks. These do not verify a live call.
- In a call, try “I’ve never invested. What if I need the money tomorrow?” Then ask “Show me Meera’s story. I’d hold because I think it must recover.” Check the partial rebound leaves ₹500 missing and the lower ending leaves ₹2,400 missing.
- Ask “Show a fictional savings example.” Check that ₹1,000 at 3% annually earns ₹30 in one year. Bank lookups may fall back to a clearly fictional rate.
- End the call and check that microphone capture stops. Never share signed URLs, personal balances or account details.

### Troubleshooting

| Symptom | Check |
|---|---|
| No voice button | Build the React app, load the root URL on port 8787 and restart with both variables set. Vite alone lacks the Node routes. |
| Connection fails | Check microphone permission, workspace access, key permissions, agent ID and available credits. A working speech key alone does not establish agent access. |
| Port in use | Check whether Bharosa is already running. Stop that instance before restarting it. |
| Calculator unavailable | Run `python --version` in the server terminal. Check that Python is on PATH. |
| Text coach unavailable | The separate /coach flow uses the BHAROSA_* model settings below. These are optional for live voice. |

## Separate text and recorded-clip demo

Use Node 24.5 or later and Python 3.11+ on PATH as `python` for the savings calculator.
From the repository root in PowerShell, create the
ignored configuration once and edit it locally.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Set the full Chat Completions endpoint, served model ID and its key if required.
Use a model that follows strict JSON instructions. Restart after edits.

```powershell
node --env-file=.env core/server.mjs
```

Open [local practice](http://127.0.0.1:8787/coach). This single-session development
server binds only to loopback. Starting again replaces the session. Sessions
expire after ten minutes. Keep this server private.

- Start with text. No voice account is necessary. For speech input add
  `ELEVENLABS_API_KEY` with [speech-to-text](https://elevenlabs.io/docs/api-reference/speech-to-text/convert)
  access. For AI narration add [text-to-speech](https://elevenlabs.io/docs/api-reference/text-to-speech/convert)
  permission and an allowed `ELEVENLABS_VOICE_ID`. Use a stock voice you have rights to.
- Use only fictional examples. Record sends a clip to ElevenLabs after Stop
  or 20 seconds. Exit while recording discards the clip. Already submitted
  requests cannot be recalled. Review the transcript before sending it to
  the coach. Enter numeric answers as digits. Listen reads the coach’s cards and question.
  Provider retention policies and usage fees apply. The app writes no audio
  or transcripts to disk. Never paste secrets in chat or browser code.
- The confirmed concern selects an original reflection and a source link
  from `evidence.mjs`. This small curated library does not fetch live prices.
  A separate historical index example is disabled unless
  `BHAROSA_HISTORY=true`. Review data permissions before enabling it.

## First-time saver walkthrough

Try “I just graduated and I’m scared I’ll lose what little I saved.”
For a loss concern, the coach asks what a decline would mean. Correct the
focus if needed. Choose Neither, then Ask in my own words, then ask
“How much interest does slice pay on savings?” Confirm the topic. Explore
the SIP explanation or move on to Meera. Use Exit to end at any point.

The demos pass the optional `explore` callback from `conversation.mjs` into
`runCoach`. The callback routes free-form questions to a bounded set of
educational cards and public rate lookups. The menu also works directly.
Only SBI and slice savings pages are supported. The app caches verified
public rates for one hour in process memory and displays the retrieval time.
It sends neither learner text nor account data to the banks. A failed
refresh discards the expired quote for display and uses a fictional example.
SBI was unavailable in the development environment. Verify source access
and terms before deployment. This cache does not remember returning learners.

`interest.py` uses Decimal, an unchanged lump sum, a fixed annual percentage
and regular compounding, with rounding to paise at the end. For an example,
from the repository root run

```powershell
python -B -c "from core.interest import calculate_interest; print(calculate_interest(1000, 3, inflation=7, index_returns=[-10]))"
```

The UI illustrates a single year on ₹1,000 with fictional inflation of 7%
and two fictional index changes of ±10%. It approximates SBI using quarterly
compounding and slice using daily compounding. It cannot reproduce actual
bank rounding, variable rates, balance changes, taxes, fees or tracking error.
Index returns, if supplied to Python, must cover the same number of years.
No FD or gold quote, current CPI feed, or live market data is retrieved.

## Personalised coaching

From the repository root with Node 24, run
`node --test core/*.test.mjs`.
Tests use scripted model replies. They check application behaviour, not model quality.

For the interactive terminal demo, copy the values below into an ignored local
`.env` file, replacing the example URL and model with an approved Chat Completions
service. Leave the key blank for a local server that needs no authentication.

```dotenv
BHAROSA_CHAT_URL=http://127.0.0.1:8000/v1/chat/completions
BHAROSA_MODEL=replace-with-served-model
BHAROSA_API_KEY=
```

Run `node --env-file=.env core/demo.mjs`. Enter the option IDs printed in
the left column, or type /exit. Use only fictional scripts. The service receives
free text as entered, plus task context. Never enter personal information,
interview transcripts, balances or account details. Review provider retention
before any real user trial. No service is bundled or auto-discovered.

Try “My uncle insists it always recovers. I worry about when the bank pays.”
Confirm or correct the concern. Choose hold and try “I don't share his certainty.
Prices could fall again.” Check the interpretation and explain the follow-up
in your own words. Try a contradictory explanation on another run.
Inspect both false positives and missed misconceptions before a live demo.

### Integration

Call `runCoach({ model, ask, show, signal })` from `coach.mjs`. On the server,
use `createModel()` from `model.mjs`. See `server.mjs` for a development
host that keeps all inference credentials off the client.

- `ask({prompt, options})` resolves to an option ID, a short sentence or null
  to exit. Keep the practice label and exit visible. Cancel pending UI input
  and abort the signal on exit or restart. `show({message, outcome?, correct?})`
  presents fixed content. Disable duplicate submissions.
- The model identifies up to two concerns. The learner picks or corrects one,
  then confirms the interpretation of their decision. Check results and confirmed
  IDs drive model selection of a new exercise. The coach evaluates the learner's
  explanation against its rubric and may run a second round. Only approved
  exercises and feedback are rendered. No model-authored prices or advice.
- `explained` refers only to the last explanation. It says nothing about
  investment readiness. `review` means the two attempts ended without a clear
  explanation. `education` ends advice requests. Handle `invalid`, `clarify`,
  `exit` and `unavailable` separately. Missing configuration, malformed output
  and timeouts (12 seconds per turn by default) cannot complete coaching.
- The model selects from a small library and can misinterpret a response.
  Confirmations and fixed wording limit the impact. This is a prototype,
  not a validated behavioural assessment.

## Basic practice baseline

Browser-compatible ES modules, no dependencies. From the repository root run
`node --test core/engine.test.mjs` with Node 24.

### UI handoff

1. Import `interpret` from `./interpret.mjs` and `reasons`, `education`, `replay`,
   `promptFor`, `evaluate` and `transfer` from `./replay.mjs`.
2. Call `await interpret(sentence, { signal })`. The default interpreter uses
   English rules. For `education`, show the fixed education message. For
   `clarify`, offer the manual choices in `reasons`. Otherwise ask the learner
   to confirm `reasons[label]` or change it. Manual selection and skip count
   as confirmed. Discard the sentence.
3. Call `replay(choice, confirmedReason)` and render both endings. On sell,
   label `ifHeld` as the alternative. Use `promptFor(result.question)` and
   then `evaluate(result.question, answer)` for feedback and retry. Accept
   Yes/No strings or whole rupee amounts. Repeat for each ID in `transfer`.
4. On a new choice or exit, abort the pending request via its AbortController
   and ignore the result if the signal was aborted. Clear reason and feedback
   on change and clear all session state on exit. Keep state in memory only.

An optional `classify({ text }, signal)` function can be passed alongside
`signal`. It must return a single label. No provider is connected. Use only
fictional scripts with external services and keep keys on the server.
