# Figma brief • proposed experience

[Read the conversations](STORIES.md) · [Engineering and QA](DELIVERY.md)

## First viewport

Design at 390 × 844 and 1440 × 900. Verify the narrow version at 360 px. A saver should be able to start, see the fictional-money promise and leave without reading a sales pitch. The two wireframes are layout proposals.

~~~text
MOBILE                                DESKTOP
Bharosa               Fund basics     Bharosa             Practice   How funds work   About
                                      ─────────────────────────────────────────────────────
Practice • fictional money            Practice • fictional money     │  Story preview
                                      What would you like           │
What worries you                      to understand about           │  Peach sleeve and record
about investing?                      investing?                    │  Meera’s course fee
                                                                    │  ₹10,000 / due in 30 days
Ask in your own words, or             [ Talk to Bharosa  → ]        │
try a decision with pretend money.    [ Try a short story  ]        │  ← 01 of 03 →
                                      No sign-up. No money moves.   │
[ Talk to Bharosa              → ]
[ Try a short story              ]    ─────────────────────────────────────────────────────
                                      I could lose money • I might need it • How funds work
No sign-up. No money moves.
─────────────────────────────────
Or start with a question
[ What if the value falls?       ]
[ Can I get my money in time?    ]
[ How could it grow?             ]
[ Where does it go?              ]
~~~

Avoid a required questionnaire. Ask for neither occupation nor real finances. A proposed completed-payment invitation can ask “Would your savings still cover a bill next month?” with Try a story and No thanks. The receipt stays complete and untouched. This placement is a mock.

## Design these states in order

| Frame | Primary content | Actions and next state |
|---|---|---|
| 01 Entry | Intro above. No market tickers, profit claims or rising graph. | Coach → 02. Short story → 06. Basics → sheet. No model → visibly self-guided practice. |
| 02 Listen | “What’s made you hesitate about investing?” Short editable answer, one voice button, optional examples. | Type or record → review → send. Never auto-submit a transcript. Offer Skip to story. |
| 03 Understand | Repeat one interpretation in ordinary language. Show both concerns when two are expressed. | Confirm, Change, Neither or Skip. If corrected, remove stale feedback. |
| 04 Explore | Show the most relevant topic first. “Which matters more right now?” Accessible cash, possible loss, growth, or understanding funds. | Show a relevant card, ask a different question, or try a story. Never force the full menu after every answer. |
| 05 Evidence | One sentence, one amount, one source. Follow with a plain-language consequence. | Inspect source and assumptions, change example, return to question. Separate unavailable, cached and fictional states. |
| 06 Practice | A small ₹500 experiment or Meera’s ₹10,000 course fee. Explain the amount and date before any choice. | Keep Hold and Sell equally prominent. Ask for reasoning before revealing Meera’s results. |
| 07 Confirm reason | “Did I understand you?” Use the person’s meaning without diagnostic labels. | Yes, Change, Choose a reason or Skip. A manual choice is already confirmed. |
| 08 Outcomes | Show both paths simultaneously, starting value once, fee repeated beside each shortfall. | Try other choice resets the reason. Change deadline is a proposed extension. |
| 09 Explain back | One relevant question, then an unseen amount, then a brief explanation in the learner’s words. | Explain mistakes without red crosses. Retry or finish. No pass percentage. |
| 10 Finish | “What you can check next time” with amount, deadline and payout terms. Show the remaining uncertainty. | Learn how a fund works, Practise again, Finish. End session and clear text. |

### Keep the agent present

~~~text
Bharosa    Practice • fictional money            Exit
────────────────────────────────────────────────────
You asked about getting money in time       Change

“If I sell today, can I pay tomorrow?”

Selling and receiving money are two steps.
The sale sets the amount in this example.
The bank credit time still needs checking.

┌ Meera’s fictional sale ──────────────────────────┐
│ Value at sale                         ₹8,200   │
│ Course fee                           ₹10,000   │
│ Still needed                          ₹1,800   │
│ In the bank by tomorrow?        Check the terms │
└─────────────────────────────────────────────────┘
[ Hear this ]    [ Why? ]     [ Try another choice ]

[ Ask a follow-up…                       Mic ] Send
~~~

Use one active question and one supporting card. On desktop, put the card beside the conversation. On mobile, put it immediately after the sentence it supports. Keep the latest confirmed concern visible. Show the user’s previous question only in disposable local state. Provide a clear way to remove it. Don’t auto-scroll while someone is reading a source.

### Outcome component

| Day 30 route | If held | Missing | If sold on day 15 | Missing |
|---|---:|---:|---:|---:|
| Partial rebound | ₹9,500 | ₹500 | ₹8,200 | ₹1,800 |
| Further fall | ₹7,600 | ₹2,400 | ₹8,200 | ₹1,800 |

On mobile show two stacked cards for the selected action. When sold, label ₹9,500 and ₹7,600 as “If held”. Never add sale proceeds to held amounts. No green success state for the rebound. “Both examples leave a gap. Other outcomes are possible.” Use a separate label for the illustrative ₹24.66 savings interest.

### Components and visual language

- Preserve the merged wordmark, burst, cream #F1EEE4, ink #151612 and copper #FF8960. Use peach #E9AD91, lilac #C8BCF1 and lime #D8E498 for story identity. Keep dark text on light fills. Never encode safety or expected gain with a colour.
- Use Public Sans for UI and a short Georgia italic phrase for emphasis. Suggested mobile type scale 40/43 headline, 26/31 question, 17/26 body, 14/20 supporting text. Reserve monospaced text for short labels. Tabular numerals with Indian grouping. Speak ₹ as rupees.
- Mobile gutters 20 px, 8 px spacing increments, controls at least 48 px high. Prefer 56 px for the main action. Allow wrapping at 200% zoom. Desktop content width around 1190 px. Conversation column 560–640 px. Keep desktop sheets short enough to read without horizontal scrolling.
- Keep the record sleeve as a recognisable story cover. Do not turn circular progress, play controls or animated equalizers into ambiguous investment actions. Make changing scenes manual and provide a text alternative. Respect reduced motion.
- Pin Practice and Exit within the session. Account for the on-screen keyboard, safe areas and sticky header. Return focus after sheets. Announce status and answers politely. Avoid announcing every animation frame.

### Voice and exceptional states

| Condition | What the person sees and can do |
|---|---|
| Microphone idle | Explain that voice is optional and who receives the clip. Show Type instead. No permission request before a tap. |
| Recording | Visible timer, “Stop and transcribe”, discard and exit. Current cap 20 seconds. Stopping sends audio. Exit while recording discards it. Already sent clips cannot be recalled. |
| Transcribing | “Turning your recording into text…” then an editable field. Show remaining characters out of 160. Preserve negations. |
| Microphone denied or speech service fails | “You can still type your reply.” Keep the draft. Do not repeatedly request access. |
| Listening | Play only on request. Provide Stop and visible text. Avoid simultaneous capture and playback. A dedicated Stop button is a design target. |
| Model or bank slow | Name the activity. “Checking the published rate…” is different from “Reading your explanation…” |
| Model unavailable | Offer retry, self-guided story or exit. Do not claim an AI assessment. |
| Source unavailable | Hide unverified numbers. Offer an explicit fictional example. |
| Advice request | “I can explain how funds work. I can’t choose one for you.” Offer fund basics and exit. |
| Exit, timeout, reload | Explain what ended. No guilt, forced account or stored transcript. Ten-minute demo expiry. |

Prioritise screens 01–03, one evidence path, the complete 06–10 loop, and recovery from a wrong interpretation. Next, add alternate paths and audio polish. Later work includes reviewed local languages, consent-based memory, additional bank sources and a balanced historical explorer.
