import { agentId } from "../core/agent.mjs"

export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end()
  res.setHeader("Cache-Control", "no-store")
  return res.status(200).json({
    model: false,
    mic: false,
    speaker: false,
    ...(agentId ? { live: true } : {})
  })
}
