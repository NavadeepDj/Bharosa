import { agentId, voiceTool } from "../core/agent.mjs"

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end()
  res.setHeader("Cache-Control", "no-store")
  if (!agentId) return res.status(503).json({ error: "Voice agent not configured" })
  const id = typeof req.query?.id === "string" ? req.query.id : ""
  try {
    let options = {}
    if (req.body && typeof req.body === "object") {
      options = req.body
    } else if (typeof req.body === "string" && req.body.trim()) {
      options = JSON.parse(req.body)
    }
    return res.status(200).json(await voiceTool(id, options))
  } catch {
    return res.status(400).json({ error: "Unavailable" })
  }
}
