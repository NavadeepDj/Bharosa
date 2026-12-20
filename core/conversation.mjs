import { lookupRate, savingsCards } from "./savings.mjs"

const basics = {
  fund: {
    message: "Imagine a group pooling savings. A mutual fund gives each investor units in that pool. The fund manager invests under the scheme’s rules. In an equity fund, the pool owns shares in businesses. Each unit can gain or lose value.",
    label: "SEBI • Mutual funds", source: "https://investor.sebi.gov.in/understanding_mf.html"
  },
  sip: {
    message: "A SIP is a schedule for putting money into a mutual fund, for example once a month. The same amount buys more units when the price is lower and fewer when it’s higher. The schedule can’t guarantee a gain.",
    label: "AMFI • SIP", source: "https://www.amfiindia.com/mutual-fund"
  },
  index: {
    message: "An index is a list of investments measured together. An index fund tries to follow that list in the same proportions. The fund can fall with the market and costs can reduce returns.",
    label: "SEBI • Index funds", source: "https://investor.sebi.gov.in/index_mutual_fund.html"
  },
  fd: {
    message: "An FD has a term. Some deposits allow early withdrawal. The bank may use the rate for the shorter period and deduct a penalty. A one percentage point penalty doesn’t mean you earn just 1%. Check that deposit’s terms.",
    label: "SBI • Deposit terms", source: "https://sbi.bank.in/en/web/interest-rates/interest-rates/deposit-rates"
  },
  emergency: {
    message: "If a bill lands tomorrow, being able to pay it has value too. The right amount to keep accessible depends on expenses, income and other support. There’s no fixed percentage for everyone."
  }
}
const choices = {
  fund: "How mutual funds work", sip: "What a SIP does", index: "What an index fund tracks",
  fd: "Withdrawing an FD early", emergency: "Money needed soon",
  compare: "Compare savings and an index", ask: "Ask in my own words", story: "Try Meera’s story"
}
const banks = { sbi: "SBI", slice: "slice", example: "Use fictional rates", back: "Go back" }

// The language model can select a lesson or a specific public lookup. Only
// reviewed IDs leave this boundary. The user can override any interpretation.
export async function explore({ input, infer, show, focus, lookup = lookupRate, signal }) {
  const familiar = await input("What feels familiar to you already?", {
    fd: "Fixed deposits", gold: "Gold", both: "Both", neither: "Neither", skip: "Skip"
  })
  const opening = {
    fd: "With a fixed deposit, you can look up the terms in advance.",
    gold: "With gold, the price you could sell for matters. A fund’s unit price can change too.",
    both: "A deposit has stated terms. Gold has a changing price. Funds have their own risks too.",
    neither: "We can start from the beginning. There’s no need to have owned either.",
    skip: "We can keep this general."
  }
  await show({ message: opening[familiar] })
  let previous = null
  while (true) {
    let topic = await input("What would you like to explore?", choices)
    if (topic === "ask") {
      const route = await infer("question",
        'Choose the closest lesson or public savings rate lookup. Return {"tool":"fund"} using fund, sip, index, fd, emergency, compare, sbi or slice. Use sbi or slice only for an explicit question about that bank’s savings rate. Do not infer a bank from other context. Clarify unsupported questions.',
        { focus, previous, text: await input("What would you like to know? Leave out personal details.") },
        r => r && Object.keys(r).length === 1 &&
          [...Object.keys(basics), "compare", "sbi", "slice"].includes(r.tool))
      if (!route) {
        await show({ message: "I’m unsure what you meant. Try one of these topics." })
        continue
      }
      const label = choices[route.tool] || banks[route.tool] + " savings rate"
      topic = await input("Is this what you meant?", { yes: label, change: "Choose another topic" }) === "yes"
        ? route.tool : null
      if (!topic) continue
    }
    if (topic === "story") return
    if (Object.hasOwn(basics, topic)) {
      await show({ ...basics[topic] })
    } else {
      const bank = topic === "compare" ? await input("Which savings example shall we use? No account details needed.", banks) : topic
      if (bank === "back") continue
      for (const card of await savingsCards(bank, lookup, signal)) await show(card)
    }
    previous = topic
  }
}
