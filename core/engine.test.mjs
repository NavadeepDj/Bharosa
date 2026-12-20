import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { interpret } from "./interpret.mjs"
import { replay, promptFor, evaluate, transfer } from "./replay.mjs"

function fixtures(name) {
  return JSON.parse(readFileSync(new URL("../examples/" + name + ".json", import.meta.url), "utf8"))
}

for (const expected of fixtures("replays")) {
  const { choice, reason } = expected
  test(choice + " / " + reason, () => {
    const result = replay(choice, reason)
    assert.deepEqual(result, expected)
    assert.ok(promptFor(result.question))
    result.endings[0].value = 0
    assert.deepEqual(replay(choice, reason), expected)
  })
}

for (const { text, expected } of fixtures("interpretation")) {
  test("rule / " + (text || "blank"), async () => assert.equal(await interpret(text), expected))
}

test("correction changes question alone, routing states cannot replay", () => {
  const before = replay("hold", "certain")
  const after = replay("hold", "uncertain")
  assert.deepEqual(after, { ...before, reason: "uncertain", question: "gap" })
  for (const id of ["clarify", "education", "constructor", null]) {
    assert.throws(() => replay("hold", id), RangeError)
  }
  assert.throws(() => replay("buy", "certain"), RangeError)
})

test("additional wording and mixed intent", async () => {
  assert.equal(await interpret("When will the cash arrive?"), "deadline")
  assert.equal(await interpret("I don't think it always comes back."), "clarify")
  assert.equal(await interpret("It always recovers but when will my bank credit it?"), "clarify")
  assert.equal(await interpret("Should I sell if I need cash?"), "education")
  assert.equal(await interpret("It might never recover."), "uncertain")
  assert.equal(await interpret("Will it be back?"), "clarify")
})

test("only exact labels from a classifier", async () => {
  for (const result of ["certain.", "certain because...", "skip", {}, null, "CERTAIN"]) {
    assert.equal(await interpret("example", { classify: () => result }), "clarify")
  }
  assert.equal(await interpret("example", { classify: () => " uncertain " }), "uncertain")
  assert.equal(await interpret("example", { classify: () => { throw Error() } }), "clarify")
  assert.equal(await interpret("x".repeat(161), { classify: () => "certain" }), "clarify")
})

test("timeout and cancellation fall back even if provider ignores abort", async () => {
  const classify = () => new Promise(() => {})
  assert.equal(await interpret("example", { classify, timeoutMs: 5 }), "clarify")
  const controller = new AbortController()
  const pending = interpret("example", { classify, signal: controller.signal })
  controller.abort()
  assert.equal(await pending, "clarify")
})

test("answer formats, retry and transfer", () => {
  for (const id of ["access", "compare", "recovery", transfer[1]]) {
    assert.equal(evaluate(id, "Yes").correct, false)
    assert.equal(evaluate(id, " No ").correct, true)
  }
  for (const input of ["₹2,400", "2400", 2400]) assert.ok(evaluate("gap", input).correct)
  for (const input of ["2,40,0", 7600, "2400abc"]) assert.ok(!evaluate("gap", input).correct)
  assert.ok(evaluate(transfer[0], "₹300").correct)
  assert.throws(() => evaluate("unknown", 0), RangeError)
})
