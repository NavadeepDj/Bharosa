import test from "node:test"
import assert from "node:assert/strict"
import { runCoach } from "./coach.mjs"
import { createModel } from "./model.mjs"

function script() {
  const calls = [], screens = [], prompts = []
  const lines = ["I worry about losing value and getting paid.", "access", "hold",
    "I know it could fall further.", "change", "uncertain", "2400", "300", "no",
    "The sale guarantees immediate credit.", "I know the amount but the bank may take time."]
  const replies = [{ topics: ["downside", "access"] }, { reason: "certain" },
    { topic: "access" }, { verdict: "misconception", next: "access" },
    { verdict: "understood", next: null }]
  const options = {
    ask({ prompt }) { prompts.push(prompt); return lines.shift() },
    show(value) { screens.push(value) },
    model({ data }) { calls.push(data); return JSON.stringify(replies.shift()) }
  }
  return { calls, screens, lines, replies, options, prompts }
}

test("confirmed correction, adaptive plan, second teach-back and no transcript forwarding", async () => {
  const { options, calls, screens, prompts } = script()
  assert.equal((await runCoach(options)).status, "explained")
  assert.deepEqual(calls.map(c => c.task), ["discover", "reason", "plan", "teachBack", "teachBack"])
  assert.deepEqual(calls[2], { task: "plan", focus: "access", choice: "hold", reason: "uncertain",
    answers: { gap: true, transferGap: true, transferRecovery: true } })
  assert.equal(screens.find(s => s.outcome).outcome.question, "gap")
  assert.equal(prompts.filter(p => p.includes("sale confirmation")).length, 2)
  assert.ok(!JSON.stringify(calls.slice(1)).includes(calls[0].text))
})

test("different model plan changes rehearsal, never changes money", async () => {
  const a = script(), b = script()
  b.replies[2] = { topic: "growth" }
  await runCoach(a.options)
  await runCoach(b.options)
  assert.deepEqual(a.screens.find(s => s.outcome), b.screens.find(s => s.outcome))
  assert.match(b.prompts[9], /₹105/)
  assert.notEqual(a.prompts[9], b.prompts[9])
})

test("no model, invalid output, timeout and mid-session outage cannot produce assessment", async () => {
  assert.equal((await runCoach({ model: createModel({}) })).status, "unavailable")
  for (const model of [() => "buy a fund", () => '{"topics":["growth"],"price":123}',
    () => '{"topics":["unknown"]}', () => new Promise(() => {})]) {
    const { options, screens } = script()
    assert.equal((await runCoach({ ...options, model, timeoutMs: 10 })).status, "unavailable")
    assert.equal(screens.length, 0)
  }
  const { options, replies } = script()
  replies.length = 3
  assert.equal((await runCoach(options)).status, "unavailable")
})

test("advice requests and exit are handled before inference", async () => {
  for (const [line, status] of [["Which mutual fund should I buy?", "education"], [null, "exit"]]) {
    const { options, lines, calls } = script()
    lines[0] = line
    assert.equal((await runCoach(options)).status, status)
    assert.equal(calls.length, 0)
  }
})

test("abort during inference discards late output", async () => {
  const controller = new AbortController()
  const { options, prompts } = script()
  const result = await runCoach({ ...options, signal: controller.signal,
    model() { controller.abort(); return '{"topics":["growth"]}' } })
  assert.equal(result.status, "exit")
  assert.equal(prompts.length, 1)
})

test("adapter sends structured fictional input and keeps credentials out of messages", async () => {
  const model = createModel({ BHAROSA_MODEL: "demo", BHAROSA_CHAT_URL: "http://localhost:8000/v1/chat/completions",
    BHAROSA_API_KEY: "dummy-secret" }, async (url, init) => {
    assert.equal(init.headers.Authorization, "Bearer dummy-secret")
    assert.equal(init.redirect, "error")
    assert.ok(!init.body.includes("dummy-secret"))
    assert.deepEqual(JSON.parse(JSON.parse(init.body).messages[1].content), { text: "example" })
    return Response.json({ choices: [{ message: { content: '{"route":"clarify"}' } }] })
  })
  assert.equal(await model({ system: "test", data: { text: "example" } }), '{"route":"clarify"}')
})
