import { execFile } from "node:child_process"
import { promisify } from "node:util"
import { fileURLToPath } from "node:url"

const run = promisify(execFile)

function calculateInterestFallback({
  principal, annual_rate, inflation = 0, years = 1, compounds_per_year = 1, index_returns = null
}) {
  const start = Number(principal)
  const rate = Number(annual_rate) / 100
  const infl = Number(inflation) / 100
  if (!Number.isFinite(start) || start < 0.01 || start > 1e12) throw new Error("Invalid principal")
  if (!Number.isFinite(rate) || rate < 0 || rate > 1) throw new Error("Invalid rate")
  if (!Number.isFinite(infl) || infl < -0.5 || infl > 1) throw new Error("Invalid inflation")
  if (!Number.isInteger(years) || years < 1 || years > 60) throw new Error("Invalid years")
  if (![1, 4, 12, 365].includes(compounds_per_year)) throw new Error("Invalid compounding")
  const fmt = v => (Math.round((v + Number.EPSILON) * 100) / 100).toFixed(2)
  const prices = (1 + infl) ** years
  const end = start * (1 + rate / compounds_per_year) ** (years * compounds_per_year)
  const result = {
    interest: fmt(end - start),
    balance: fmt(end),
    purchasing_power: fmt(end / prices),
    real_change: fmt(end / prices - start)
  }
  if (index_returns !== null) {
    if (!Array.isArray(index_returns) || index_returns.length !== years) throw new Error("Invalid index_returns")
    let value = start
    for (const change of index_returns) {
      const pct = Number(change)
      if (!Number.isFinite(pct) || pct < -100 || pct > 200) throw new Error("Invalid index return")
      value *= 1 + pct / 100
    }
    result.index_balance = fmt(value)
    result.index_gain = fmt(value - start)
    result.index_purchasing_power = fmt(value / prices)
  }
  return result
}

export async function calculateInterest(input, signal) {
  const script = fileURLToPath(new URL("./interest.py", import.meta.url))
  try {
    const { stdout } = await run("python", ["-I", "-B", script, JSON.stringify(input)],
      { signal, timeout: 4000, windowsHide: true })
    return JSON.parse(stdout)
  } catch (error) {
    if (error?.code === "ENOENT") return calculateInterestFallback(input)
    throw error
  }
}

const banks = {
  sbi: {
    name: "SBI", source: "https://sbi.bank.in/web/interest-rates/savings-bank-deposits",
    match: /Across all account balances\s+(\d{1,2}(?:\.\d{1,3})?)\s*%\s*p\.a\./gi,
    detail: "The bank can change this rate."
  },
  slice: {
    name: "slice", source: "https://help.slice.bank.in/support/solutions/articles/84000396024-what-is-the-interest-rate-on-savings-account-",
    match: /tracking 100%\s+RBI repo rate, currently at\s+(\d{1,2}(?:\.\d{1,3})?)\s*%\s*per annum/gi,
    detail: "This rate tracks the RBI repo rate and can change. Interest is paid daily."
  }
}

// Only the two public product pages are eligible. No user information in the cache.
export function createRateLookup(request = fetch, now = Date.now) {
  const cache = new Map()
  return async (bank, signal) => {
    if (!Object.hasOwn(banks, bank)) throw new RangeError("Unsupported bank")
    signal?.throwIfAborted()
    const cached = cache.get(bank)
    if (cached && now() >= cached.at && now() - cached.at < 3600000) return cached
    const spec = banks[bank]
    const timeout = AbortSignal.timeout(4500)
    const response = await request(spec.source, {
      redirect: "error", signal: signal ? AbortSignal.any([timeout, signal]) : timeout
    })
    if (!response.ok) throw new Error("Source unavailable")
    const page = (await response.text()).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>|&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ")
    const matches = [...page.matchAll(spec.match)]
    if (matches.length !== 1 || Number(matches[0][1]) > 20) throw new Error("Unverified rate")
    const entry = Object.freeze({ at: now(), rate: matches[0][1] })
    cache.set(bank, entry)
    return entry
  }
}

export const lookupRate = createRateLookup()

function normalizeOptions(bank, options = {}) {
  if (options == null || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Invalid practice options")
  }
  const { amount = 1000, years = 1, rate: customRate } = options
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 100 || amount > 10000000) {
    throw new RangeError("Amount outside supported illustration range")
  }
  if (!Number.isInteger(years) || years < 1 || years > 30) {
    throw new RangeError("Years outside supported illustration range")
  }
  if (customRate !== undefined) {
    if (bank !== "example") throw new RangeError("Custom rate is only valid for example illustrations")
    if (typeof customRate !== "number" || !Number.isFinite(customRate) || customRate < 0 || customRate > 25) {
      throw new RangeError("Rate outside supported illustration range")
    }
  }
  return { principal: Math.round(amount * 100) / 100, years, customRate }
}

function formatRupees(value) {
  return "₹" + (Number.isInteger(value)
    ? value.toLocaleString("en-IN")
    : value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
}

export async function savingsCards(bank, lookup, signal, options = {}) {
  const { principal, years, customRate } = normalizeOptions(bank, options)
  const cards = []
  let rate = customRate !== undefined ? String(customRate) : "3"
  let frequency = 1
  let basis = customRate !== undefined ? "Using the stated rate as an illustration" : "Fictional savings rate"
  if (bank !== "example") {
    const spec = banks[bank]
    if (!Object.hasOwn(banks, bank)) throw new RangeError("Unsupported bank")
    try {
      const quote = await lookup(bank, signal)
      rate = quote.rate
      frequency = bank === "slice" ? 365 : 4
      basis = "Assuming the quoted rate stays constant"
      cards.push({ message: spec.name + " lists " + rate + "% a year. " + spec.detail +
        " Checked " + new Date(quote.at).toISOString().slice(0, 16).replace("T", " ") + " UTC.",
        source: spec.source, label: spec.name + " savings terms" })
    } catch {
      signal?.throwIfAborted()
      if (options.voice) return { answer: "I couldn’t verify the " + spec.name + " savings rate. Would you like a fictional example?" }
      cards.push({ message: "I couldn’t verify the current " + spec.name + " rate. Let’s use an unrelated fictional example.",
        source: bank === "sbi" ? "https://sbi.bank.in/en/web/interest-rates" : spec.source,
        label: spec.name + " rates" })
    }
  }
  try {
    const input = { principal, annual_rate: rate, inflation: 7, years, compounds_per_year: frequency }
    if (options.voice && options.focus !== "comparison") {
      const result = await calculateInterest(input, signal)
      const term = years === 1 ? "one year" : years + " years"
      const assumption = bank === "example" ? "At an illustrative " + rate + "% a year" :
        "If " + banks[bank].name + " stays at " + rate + "% a year"
      const rupees = n => formatRupees(Math.abs(Number(n)) < 1 ? Math.abs(Number(n)) : Math.round(Math.abs(Number(n))))
      let answer
      if (options.focus === "inflation") {
        const delta = Number(result.real_change)
        const effect = delta === 0 ? "your buying power would stay the same" :
          "you’d have about " + rupees(delta) + (delta < 0 ? " less" : " more") + " buying power in today’s money"
        const conditions = bank === "example" ? "Assuming " + rate + "% interest and 7% inflation each year" :
          assumption + " and we assume 7% annual inflation"
        answer = conditions + ", " + effect + " after " + term + "."
      } else if (options.focus === "interest") {
        answer = assumption + ", you’d earn about " + rupees(result.interest) + " in interest over " + term + " before tax."
      } else {
        answer = assumption + ", you’d have about " + rupees(result.balance) + " after " + term + " before tax."
      }
      return { answer }
    }
    const upPath = Array(years).fill(10)
    const downPath = years === 1 ? [-10] : [-15, ...Array(years - 1).fill(5)]
    const [result, fall] = await Promise.all([upPath, downPath].map(path =>
      calculateInterest({ ...input, index_returns: path }, signal)))
    const period = { 1: "annually", 4: "quarterly", 365: "daily" }[frequency]
    const amountLabel = formatRupees(principal)
    if (years === 1 && principal === 1000 && customRate === undefined) {
      cards.push({ message: basis + " • " + rate + "% compounded " + period +
        ". Over one year, ₹1,000 earns about ₹" + result.interest + ", leaving ₹" + result.balance +
        ". If prices rose by an imaginary 7%, that would buy what ₹" + result.purchasing_power +
        " buys today. This illustration ignores fees, taxes and changes in the balance." })
      cards.push({ message: "Same ₹1,000, same year. In two made-up equity index scenarios, a 10% rise leaves ₹" +
        result.index_balance + " and a 10% fall leaves ₹" + fall.index_balance +
        " before costs. Neither outcome has an assigned probability. An index fund aims to follow an index and can lag it.",
        source: "https://investor.sebi.gov.in/index_mutual_fund.html", label: "SEBI • Index funds" })
    } else {
      const horizon = years === 1 ? "one year" : years + " years"
      cards.push({ message: basis + " • " + rate + "% compounded " + period +
        ". Over " + horizon + ", " + amountLabel + " earns about ₹" + result.interest + ", leaving ₹" + result.balance +
        ". If prices rose by an imaginary 7% a year, that would buy what ₹" + result.purchasing_power +
        " buys today. This illustration ignores fees, taxes and changes in the balance." })
      const scenarioSummary = years === 1
        ? "a 10% rise leaves ₹" + result.index_balance + " (buying power ₹" + result.index_purchasing_power +
          ") and a 10% fall leaves ₹" + fall.index_balance + " (buying power ₹" + fall.index_purchasing_power + ")"
        : "a steady 10% annual rise leaves ₹" + result.index_balance + " (buying power ₹" + result.index_purchasing_power +
          ") and an early 15% drop followed by 5% annual recovery leaves ₹" + fall.index_balance +
          " (buying power ₹" + fall.index_purchasing_power + ")"
      cards.push({ message: "Same " + amountLabel + ", same " + horizon + ". In two made-up equity index scenarios, " +
        scenarioSummary + " before costs. Neither outcome has an assigned probability. An index fund aims to follow an index and can lag it.",
        source: "https://investor.sebi.gov.in/index_mutual_fund.html", label: "SEBI • Index funds" })
    }
  } catch {
    signal?.throwIfAborted()
    cards.push({ message: "The calculator is unavailable. We can still explore how funds work." })
  }
  return cards
}
