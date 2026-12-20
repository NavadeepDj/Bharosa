const labels = ["certain", "uncertain", "deadline", "clarify", "education"]

// Conservative English demo rules. A match still needs learner confirmation.
function localReason(text) {
  const timing = /\b(?:bank|account|credit(?:ed)?|cash|withdrawal|receive (?:the |my )?money|money (?:arrive|reach))\b/.test(text)
  const uncertain = /\b(?:not guaranteed|isn't guaranteed|no guarantee|might never recover|(?:doubt|unsure|not sure).*(?:recover|come back)|(?:might|could|may|can) (?:still )?(?:fall|drop|lose|go down|not recover)|(?:might|could|may) (?:recover|come back))\b/.test(text)
  const certain = /\b(?:always (?:comes back|recovers|bounces back)|(?:must|definitely|surely|will always) (?:recover|come back|bounce back)|(?:recovery|full amount|return|getting it back) is guaranteed)\b/.test(text)
  if ([timing, uncertain, certain].filter(Boolean).length !== 1) return "clarify"
  if (timing) return "deadline"
  if (uncertain) return "uncertain"
  if (/\?|\b(?:not|never|don't|isn't|can't|doubt|unsure|false|wrong|disagree)\b/.test(text)) return "clarify"
  return "certain"
}

// Optional classifier receives only the fictional sentence and cancellation signal.
export async function interpret(text, { classify, signal, timeoutMs = 3000 } = {}) {
  if (typeof text !== "string" || signal?.aborted) return "clarify"
  const sentence = text.trim()
  if (!sentence || sentence.length > 160) return "clarify"
  const normalized = sentence.toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ")
  if (requestsAdvice(normalized)) return "education"
  if (!classify) return localReason(normalized)
  return classifyWithTimeout(sentence, classify, signal, timeoutMs)
}

export function requestsAdvice(text) {
  const normalized = text.toLowerCase().replace(/\s+/g, " ")
  const advice = [
    /\b(?:recommend|suggest|best (?:stock|fund|mutual fund))\b/,
    /\b(?:(?:should|shall|can) i|(?:whether|if) i should) (?:buy|sell|hold|invest)\b/,
    /\b(?:which|what) (?:stock|fund|mutual fund) (?:to|should)\b/,
    /\btell me (?:what|when) to (?:buy|sell|hold)\b/
  ]
  return advice.some(pattern => pattern.test(normalized))
}

async function classifyWithTimeout(sentence, classify, signal, timeoutMs) {
  const controller = new AbortController()
  const cancel = () => controller.abort()
  const cancelled = new Promise(resolve => {
    controller.signal.addEventListener("abort", () => resolve("clarify"), { once: true })
  })
  signal?.addEventListener("abort", cancel, { once: true })
  const timer = setTimeout(cancel, timeoutMs)
  try {
    const result = await Promise.race([cancelled, classify({ text: sentence }, controller.signal)])
    const label = typeof result === "string" ? result.trim() : ""
    return !controller.signal.aborted && labels.includes(label) ? label : "clarify"
  } catch {
    return "clarify"
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener("abort", cancel)
  }
}
