// Original, reviewed-in-code teaching copy. No generated claims or asset picks.
const sebi = "https://investor.sebi.gov.in/"
const library = {
  access: {
    reflection: "When a bill has a deadline, knowing when the money arrives can matter as much as knowing its value.",
    fact: "A redemption request and a bank credit happen at different steps. Look for the payout terms in the scheme documents.",
    source: sebi + "open_ended_fund.html"
  },
  recovery: {
    reflection: "Someone who saw a recovery may remember the relief. Someone who had a bill due earlier may remember the wait. Both experiences matter.",
    fact: "The date of a bill is fixed. The value of a fund on that date can change.",
    source: sebi + "understanding_mf.html"
  },
  downside: {
    reflection: "A loss can feel especially painful when you remember the effort it took to save. It’s reasonable to want a margin for error.",
    fact: "A fund can spread money across businesses. Several of them can still fall in value together.",
    source: sebi + "understanding_mf.html"
  },
  growth: {
    reflection: "It’s worth asking where a gain could come from before thinking about how large it might be.",
    fact: "An equity fund pools money to buy shares. As those shares rise or fall, the value of a unit can change too.",
    source: sebi + "understanding_mf.html"
  }
}

export function evidenceFor(focus, history = false) {
  if (!Object.hasOwn(library, focus)) throw new RangeError("Unknown concern")
  const { reflection, fact, source } = library[focus]
  const cards = [{ message: reflection + " " + fact, source, label: "SEBI Investor" }]
  if (history && focus !== "access") {
    // NSE Indices 2025 whitepaper, INR calendar returns, expressed in basis points.
    const afterLoss = 1000 * (10000 - 5127) / 10000
    const afterGain = afterLoss * (10000 + 7759) / 10000
    cards.push({
      message: "Historical example • Nifty 50 Total Return Index in INR. In 2008 it fell 51.27%. In 2009 it rose 77.59%. A hypothetical ₹1,000 became ₹" +
        afterLoss.toFixed(2) + " and then ₹" + afterGain.toFixed(2) +
        ". The gain started from a smaller amount. This selected period excludes costs and taxes and cannot predict future returns.",
      source: "https://niftyindices.com/docs/default-source/indices/nifty-50/nifty-50-whitepaper_2025.pdf#page=12",
      label: "NSE Indices • 2025 whitepaper"
    })
  }
  return cards
}

export const nextStep = {
  message: "You can stop here. If you’re curious about the process, learn how identity verification (KYC) works, then look at a fund’s risk label, costs and redemption terms. It’s okay to keep saving.",
  source: sebi + "kyc.html", label: "SEBI Investor • KYC"
}
