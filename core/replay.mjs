const checks = {
  recovery: ["Does waiting guarantee ₹10,000 by day 30?", "no",
    "No. Even the rebound leaves ₹500 missing."],
  gap: ["If held, how much is missing in the lower ending?", 2400,
    "₹10,000 minus ₹7,600 leaves ₹2,400 missing."],
  access: ["Does selling tell you exactly when the bank will credit you?", "no",
    "No. Selling fixes ₹8,200 in this story. Check redemption terms separately."],
  compare: ["Does either held ending cover the full fee?", "no",
    "No. Both ₹9,500 and ₹7,600 are below ₹10,000."],
  transferGap: ["A different ₹5,000 bill is due today. The units are worth ₹4,700. How much is missing?", 300,
    "₹5,000 minus ₹4,700 leaves ₹300 missing."],
  transferRecovery: ["Would waiting guarantee full recovery?", "no",
    "No. Waiting does not guarantee the full ₹5,000."]
}

export const reasons = Object.freeze({
  certain: "I think the value must come back.",
  uncertain: "I think it could fall further.",
  deadline: "My concern is when the money arrives.",
  skip: "Skip the reason."
})

export const education = "We can explain how funds work. We can’t pick one for you."
export const transfer = Object.freeze(["transferGap", "transferRecovery"])
const questions = { certain: "recovery", uncertain: "gap", deadline: "access", skip: "compare" }

// Call only after confirmation, manual selection or explicit skip.
export function replay(choice, reason) {
  if (!["hold", "sell"].includes(choice) ||
      typeof reason !== "string" || !Object.hasOwn(questions, reason)) {
    throw new RangeError("Expected hold/sell and a confirmed reason or skip")
  }
  const units = 100
  const goal = units * 100
  const day15 = units * 82
  function ending(path, price) {
    const ifHeld = units * price
    const value = choice === "hold" ? ifHeld : day15
    return { path, value, gap: goal - value, ifHeld }
  }
  return {
    scenario: "meera-v1", choice, reason, goal, day15,
    endings: [ending("rebound", 95), ending("fall", 76)],
    question: questions[reason]
  }
}

function check(id) {
  if (typeof id !== "string" || !Object.hasOwn(checks, id)) {
    throw new RangeError("Unknown question")
  }
  return checks[id]
}

export function promptFor(id) {
  return check(id)[0]
}

export function evaluate(id, answer) {
  const [, expected, feedback] = check(id)
  const input = typeof answer === "string" ? answer.trim().toLowerCase() : answer
  const correct = typeof expected === "number" && typeof input === "string"
    ? /^₹?\s*(?:\d+|\d,\d{3})$/.test(input) && Number(input.replace(/[₹,\s]/g, "")) === expected
    : input === expected
  return { correct, feedback }
}
