// Sync core/agent-persona.md and tool schemas to the configured private ElevenLabs agent.
import { loadPersona, practiceTool } from "./agent.mjs"
import { marketTool } from "./market-tool.mjs"

function toApiTool({ expectsResponse, ...tool }) {
  return { ...tool, expects_response: expectsResponse }
}

export async function syncAgent({
  key = process.env.ELEVENLABS_API_KEY,
  id = process.env.ELEVENLABS_AGENT_ID,
  request = fetch
} = {}) {
  if (!key || !/^agent_[a-zA-Z0-9]+$/.test(id || "")) {
    throw Error("Check ELEVENLABS_API_KEY and ELEVENLABS_AGENT_ID configuration")
  }
  const { firstMessage, prompt } = loadPersona()

  async function api(path, method = "GET", data) {
    const res = await request("https://api.elevenlabs.io/v1/convai/" + path, {
      method,
      headers: { "xi-api-key": key, "content-type": "application/json" },
      body: data && JSON.stringify(data),
      redirect: "error",
      signal: AbortSignal.timeout(18000)
    })
    if (!res.ok) {
      const detail = await res.text().catch(() => "")
      throw Error("ElevenLabs " + method + " " + path + " failed: " + res.status + " " + detail.slice(0, 200))
    }
    return res.json()
  }

  const agentPath = "agents/" + id
  const agent = await api(agentPath)
  if (!agent.platform_settings?.auth?.enable_auth) {
    throw Error("Expected private Bharosa agent with auth enabled")
  }

  const oldPrompt = agent.conversation_config?.agent?.prompt || {}
  const existingIds = Array.isArray(oldPrompt.tool_ids) ? [...oldPrompt.tool_ids] : []
  const byName = new Map()

  for (const toolId of existingIds) {
    const record = await api("tools/" + toolId)
    const name = record?.tool_config?.name || record?.name
    if (name) byName.set(name, toolId)
  }

  const desiredTools = [practiceTool, marketTool]
  const finalIds = [...existingIds]

  for (const spec of desiredTools) {
    const toolConfig = toApiTool(spec)
    const existingId = byName.get(spec.name)
    if (existingId) {
      await api("tools/" + existingId, "PATCH", { tool_config: toolConfig })
    } else {
      const created = await api("tools", "POST", { tool_config: toolConfig })
      if (!created?.id) throw Error("Missing tool ID for " + spec.name)
      finalIds.push(created.id)
      byName.set(spec.name, created.id)
    }
  }

  const patchPrompt = finalIds.length > 0
    ? { prompt, tool_ids: [...new Set(finalIds)] }
    : { prompt, tools: desiredTools.map(toApiTool) }

  await api(agentPath, "PATCH", {
    conversation_config: {
      agent: {
        first_message: firstMessage,
        prompt: patchPrompt
      }
    }
  })

  const verified = await api(agentPath)
  const verifiedPrompt = verified.conversation_config?.agent?.prompt || {}
  const verifiedTools = Array.isArray(verifiedPrompt.tools) ? verifiedPrompt.tools : []
  const verifiedIds = Array.isArray(verifiedPrompt.tool_ids) ? verifiedPrompt.tool_ids : []
  const names = verifiedTools.length
    ? verifiedTools.map(t => t.name)
    : [...byName.keys()].filter(name => verifiedIds.includes(byName.get(name)))

  if (!verified.platform_settings?.auth?.enable_auth ||
      !names.includes("bharosa_practice") ||
      !names.includes("published_data")) {
    throw Error("Agent verification failed after sync")
  }

  return {
    agentId: id,
    firstMessage: verified.conversation_config?.agent?.first_message,
    tools: names
  }
}

if (import.meta.main) {
  const summary = await syncAgent()
  console.log("Synced private Bharosa agent:", summary.agentId, "| tools:", summary.tools.join(", "))
}
