import { agentId, connectAgent } from "../core/agent.mjs"

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end()
  res.setHeader("Cache-Control", "no-store")
  if (!agentId) return res.status(503).json({ error: "Voice agent not configured" })
  try {
    return res.status(200).json(await connectAgent())
  } catch {
    return res.status(502).json({ error: "Voice unavailable" })
  }
}
