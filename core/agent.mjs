import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js"
import { replay } from "./replay.mjs"
import { savingsCards, lookupRate } from "./savings.mjs"

export const agentId = process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_AGENT_ID
export async function connectAgent() {
  if (!agentId) throw Error("Agent not configured")
  const client = new ElevenLabsClient()
  const { signedUrl } = await client.conversationalAi.conversations.getSignedUrl({ agentId })
  if (!signedUrl?.startsWith("wss://")) throw Error("Voice unavailable")
  return { signedUrl }
}

export async function voiceTool(id) {
  if (["slice", "sbi", "example"].includes(id)) return savingsCards(id, lookupRate)
  if (["hold", "sell"].includes(id)) return replay(id, "skip")
  throw Error("Unknown exercise")
}

if (import.meta.main) {
  if (agentId) throw Error("An agent ID is already configured.")
  const client = new ElevenLabsClient()
  try {
    const result = await client.conversationalAi.agents.create({
      name: "Bharosa • First investment practice",
      platformSettings: { auth: { enableAuth: true }, privacy: { recordVoice: false } },
      conversationConfig: {
        agent: {
          language: "en",
          firstMessage: "Hi, I’m Bharosa. Let’s practise with fictional money. Please leave out personal details. What worries you about investing?",
          prompt: {
            prompt: `You are Bharosa, a patient educational voice coach for first-time Indian savers. Use short, original, everyday English. Ask one question per turn and wait. Never pressure anyone to invest. No personal advice, allocations, picks, predictions, orders, account details or promises. Never infer psychology from demographics. Respect an FD preference.
Clarify whether the concern is losing value, getting cash on time, or understanding funds. Confirm your interpretation and accept corrections. Explain a SIP as a schedule and an index fund as tracking an index with risk.
For savings examples ask which bank to illustrate. Call bharosa_practice with sbi, slice or example before discussing numbers. Explain the source, period and assumptions. Clearly distinguish fictional rates from retrieved ones. Never invent figures if the tool fails.
For a rehearsal, Meera needs ten thousand rupees on day thirty. Her fictional fund falls to eight thousand two hundred on day fifteen. Ask hold or sell and why. Call bharosa_practice with the chosen action. Use only returned numbers. Distinguish sale value from bank credit. Ask about guaranteed recovery, shortfall or access according to their confirmed reasoning. Ask them to explain it back. Offer to finish.`,
            tools: [{ type: "client", name: "bharosa_practice", expectsResponse: true,
              description: "Run a verified practice calculation or retrieve a savings illustration.",
              parameters: { type: "object", properties: { exercise: { type: "string", description: "Confirmed exercise", enum: ["hold","sell","slice","sbi","example"] } }, required: ["exercise"] }
            }]
          }
        }
      }
    })
    console.log("Set ELEVENLABS_AGENT_ID=" + result.agentId + " in .env")
  } catch (error) {
    console.error("Agent creation failed", error.statusCode, error.body?.detail?.status)
    process.exitCode = 1
  }
}
