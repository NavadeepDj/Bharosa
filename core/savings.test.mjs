import test from "node:test"
import assert from "node:assert/strict"
import { runCoach } from "./coach.mjs"
import { explore } from "./conversation.mjs"
import { calculateInterest, createRateLookup, savingsCards } from "./savings.mjs"

test("voice gives only the requested figure and never substitutes a fictional bank quote", async () => {
  const opts = { voice: true, amount: 50000, years: 3 }
  const quote = async () => ({ rate: "6", at: 0 })
  for (const [focus, number] of [["inflation", "₹1,136 less"], ["balance", "₹59,860"], ["interest", "₹9,860"]]) {
    const { answer } = await savingsCards("slice", quote, undefined, { ...opts, focus })
    assert.ok(answer.includes(number))
    assert.equal(answer.match(/₹/g).length, 1)
    assert.ok(answer.split(/\s+/).length <= 35)
    assert.doesNotMatch(answer, /index|fund/i)
  }
  const missing = await savingsCards("slice", async () => { throw Error() }, undefined, opts)
  assert.doesNotMatch(missing.answer, /%|₹/)
})
import { loadPersona, practiceTool } from "./agent.mjs"
import { syncAgent } from "./sync-agent.mjs"

test("one-year nominal gain, purchasing power, and equal horizon index example", async () => {
  assert.deepEqual(await calculateInterest({ principal: 1000, annual_rate: 3, inflation: 7, index_returns: [-10] }), {
    interest: "30.00", balance: "1030.00", purchasing_power: "962.62", real_change: "-37.38",
    index_balance: "900.00", index_gain: "-100.00", index_purchasing_power: "841.12"
  })
})
test("multi-year returns compound in sequence, invalid periods fail", async () => {
  const data = { principal: 1000, annual_rate: 3, years: 2, index_returns: [-50, 50] }
  const result = await calculateInterest(data)
  assert.equal(result.index_balance, "750.00")
  assert.equal(result.interest, "60.90")
  for (const invalid of [{ years: 1 }, { annual_rate: "NaN" }, { inflation: -100 }, { principal: -1 }]) {
    await assert.rejects(calculateInterest({ ...data, ...invalid }))
  }
})
test("cache separates banks, expires after an hour, fails closed on changed or ambiguous markup", async () => {
  let time = 0, calls = 0
  const page = "Across all account Balances <b>2.50%</b> p.a."
  const pages = [page, "tracking 100% RBI repo rate, currently at 6% per annum", page + page, "New layout 4%", page.replace("2.50", "3.15")]
  const lookup = createRateLookup(async () => new Response(pages[calls++]), () => time)
  assert.equal((await lookup("sbi")).rate, "2.50")
  time += 3599999
  assert.equal((await lookup("sbi")).at, 0)
  assert.equal((await lookup("slice")).rate, "6")
  assert.equal(calls, 2)
  time++
  await assert.rejects(lookup("sbi"))
  await assert.rejects(lookup("sbi"))
  assert.equal((await lookup("sbi")).rate, "3.15")
  await assert.rejects(lookup("other"))
  assert.equal(calls, 5)
})
test("unavailable bank gets a labelled example, never a false bank quote", async () => {
  const cards = await savingsCards("sbi", async () => { throw Error() })
  assert.match(cards[0].message, /couldn’t verify/)
  assert.match(cards[1].message, /Fictional.*₹30.00.*₹962.62/)
  assert.match(cards[2].message, /1100.00.*900.00/)
})
test("first saver explains fear, selects neither and asks about slice, then learns about SIP", async () => {
  const lines = ["I just graduated. I fear losing money.", "I may need it soon.", "access", "neither",
    "ask", "How much interest does slice pay?", "yes", "sip", "story", null]
  const replies = [{ topics: ["downside"] }, { topics: ["access"] }, { tool: "slice" }]
  const prompts = [], cards = [], banks = []
  const result = await runCoach({
    ask: ({ prompt }) => { prompts.push(prompt); return lines.shift() },
    model: () => JSON.stringify(replies.shift()),
    show: card => cards.push(card.message),
    explore: opts => explore({ ...opts, lookup: async bank => { banks.push(bank); return { at: 0, rate: "6" } } })
  })
  assert.equal(result.status, "exit")
  assert.match(prompts[1], /worry you most/)
  assert.deepEqual(banks, ["slice"])
  assert.ok(cards.some(c => /₹61.83/.test(c)))
  assert.ok(cards.some(c => /SIP is a schedule/.test(c)))
  assert.match(prompts.at(-1), /Meera/)
})
test("a corrected interpretation never contacts the proposed bank", async () => {
  const lines = ["gold", "ask", "Explain interest", "change", "story"]
  let count = 0
  await explore({ input: () => lines.shift(), infer: () => ({ tool: "slice" }), show: () => {}, lookup: () => { count++ } })
  assert.equal(lines.length, 0)
  assert.equal(count, 0)
})
test("custom amount, years and example rate compound accurately and guard verified banks", async () => {
  const sbiCards = await savingsCards("sbi", async () => ({ at: 0, rate: "2.50" }), undefined, { amount: 10000, years: 3 })
  assert.match(sbiCards[0].message, /SBI lists 2\.50%/)
  assert.match(sbiCards[1].message, /Over 3 years, ₹10,000 earns about ₹776\.33, leaving ₹10776\.33/)
  assert.match(sbiCards[2].message, /Same ₹10,000, same 3 years.*13310\.00.*9371\.25/)

  const fdCards = await savingsCards("example", async () => assert.fail(), undefined, { amount: 25000, years: 5, rate: 6.5 })
  assert.match(fdCards[0].message, /Using the stated rate as an illustration • 6\.5%.*Over 5 years, ₹25,000/)
  assert.match(fdCards[1].message, /Same ₹25,000, same 5 years/)

  await assert.rejects(savingsCards("sbi", async () => ({ at: 0, rate: "2.50" }), undefined, { rate: 9 }), RangeError)
  await assert.rejects(savingsCards("example", async () => {}, undefined, { amount: 50 }), RangeError)
  await assert.rejects(savingsCards("example", async () => {}, undefined, { years: 0 }), RangeError)
})
test("agent persona playbook loads behavioral mutual-fund coaching and syncs private tools", async () => {
  const { firstMessage, prompt } = loadPersona()
  assert.match(firstMessage, /Bharosa.*saving or investing/i)
  assert.ok(firstMessage.split(/\s+/).length < 20)
  assert.ok(!prompt.includes("{{MARKET_GUIDANCE}}"))
  assert.match(prompt, /RateScan\.in/)
  assert.match(prompt, /mutual funds/i)
  assert.match(prompt, /Do not steer beginners into individual stocks/i)
  assert.ok(practiceTool.parameters.properties.amount)
  assert.ok(practiceTool.parameters.properties.years)
  assert.ok(practiceTool.parameters.properties.rate)

  const patches = []
  let patched = false
  const summary = await syncAgent({
    key: "test-key",
    id: "agent_abc123",
    async request(url, init = {}) {
      const method = init.method || "GET"
      if (url.endsWith("/agents/agent_abc123") && method === "GET") {
        return Response.json({
          platform_settings: { auth: { enable_auth: true } },
          conversation_config: {
            agent: {
              first_message: patched ? firstMessage : "Old greeting",
              prompt: {
                prompt: patched ? prompt : "Old prompt",
                tool_ids: ["tool_1", "tool_2"],
                tools: [{ name: "bharosa_practice" }, { name: "published_data" }]
              }
            }
          }
        })
      }
      if (url.endsWith("/tools/tool_1") && method === "GET") return Response.json({ tool_config: { name: "bharosa_practice" } })
      if (url.endsWith("/tools/tool_2") && method === "GET") return Response.json({ tool_config: { name: "published_data" } })
      if (method === "PATCH") {
        patches.push({ url, body: JSON.parse(init.body) })
        if (url.endsWith("/agents/agent_abc123")) patched = true
        return Response.json({ ok: true })
      }
      throw Error("Unexpected call: " + method + " " + url)
    }
  })
  assert.equal(summary.firstMessage, firstMessage)
  assert.deepEqual(summary.tools, ["bharosa_practice", "published_data"])
  assert.equal(patches.length, 3)
})
