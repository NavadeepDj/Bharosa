import { marketResponse } from "../core/market.mjs"

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end()
  res.setHeader("Cache-Control", "no-store")
  const stream = req.body !== undefined
    ? [typeof req.body === "string" ? req.body : JSON.stringify(req.body)]
    : req
  const data = await marketResponse(stream)
  return res.status(200).json(data)
}
