import { readFileSync } from "node:fs"
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js"
import { guidance, marketTool } from "./market-tool.mjs"
import { replay } from "./replay.mjs"
import { savingsCards, lookupRate } from "./savings.mjs"

export function loadPersona() {
  const raw = readFileSync(new URL("./agent-persona.md", import.meta.url), "utf8")
  const match = raw.match(/## First Message\s+([\s\S]*?)\s+## System Prompt\s+([\s\S]*)$/)
  if (!match) throw Error("Invalid agent-persona.md structure")
  return {
    firstMessage: match[1].trim(),
    prompt: match[2].trim().replace("{{MARKET_GUIDANCE}}", guidance)
  }
}

export const practiceTool = {
  type: "client",
  name: "bharosa_practice",
  expectsResponse: true,
  description: "Answer just the requested savings question or run Meera’s rehearsal.",
  parameters: {
    type: "object",
    properties: {
      focus: {
        type: "string",
        enum: ["balance", "interest", "inflation", "comparison"],
        description: "Use inflation for purchasing power. Use comparison only if the user explicitly asks about index funds."
      },
      exercise: {
        type: "string",
        description: "Use 'sbi' or 'slice' for live savings lookup + math, 'example' for fictional or RateScan-verified rate math, or 'hold'/'sell' for Meera's rehearsal.",
        enum: ["hold", "sell", "slice", "sbi", "example"]
      },
      amount: {
        type: "number",
        description: "Optional fictional rupee amount to illustrate (100 to 10000000, default 1000)."
      },
      years: {
        type: "integer",
        description: "Optional illustration timeframe in full years (1 to 30, default 1)."
      },
      rate: {
        type: "number",
        description: "Optional annual interest rate percentage (0 to 25) only when exercise is 'example' (for example, a bank rate retrieved via published_data)."
      }
    },
    required: ["exercise"]
  }
}

export const agentId = process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_AGENT_ID
export async function connectAgent() {
  if (!agentId) throw Error("Agent not configured")
  const client = new ElevenLabsClient()
  const { signedUrl } = await client.conversationalAi.conversations.getSignedUrl({ agentId })
  if (!signedUrl?.startsWith("wss://")) throw Error("Voice unavailable")
  return { signedUrl }
}

export async function voiceTool(id, options = {}) {
  if (["slice", "sbi", "example"].includes(id)) return savingsCards(id, lookupRate, undefined, { ...options, voice: true })
  if (["hold", "sell"].includes(id)) return replay(id, "skip")
  throw Error("Unknown exercise")
}

if (import.meta.main) {
  if (agentId) throw Error("An agent ID is already configured. Run core/sync-agent.mjs to update it.")
  const { firstMessage, prompt } = loadPersona()
  const client = new ElevenLabsClient()
  try {
    const result = await client.conversationalAi.agents.create({
      name: "Bharosa • First investment practice",
      platformSettings: { auth: { enableAuth: true }, privacy: { recordVoice: false } },
      conversationConfig: {
        agent: {
          language: "en",
          firstMessage,
          prompt: {
            prompt,
            tools: [practiceTool, marketTool]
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
