import { createServer } from "node:http"
import { marketResponse } from "./market.mjs"
import { randomUUID } from "node:crypto"
import { readFileSync, existsSync } from "node:fs"
import { runCoach } from "./coach.mjs"
import { createModel } from "./model.mjs"
import { createVoice } from "./voice.mjs"
import { explore } from "./conversation.mjs"
import { agentId, connectAgent, voiceTool } from "./agent.mjs"

const page = readFileSync(new URL("./practice.html", import.meta.url))
const script = readFileSync(new URL("./practice.js", import.meta.url))
const home = new URL("../dist/index.html", import.meta.url)

// Single local learner. Each question releases one HTTP response.
export function practiceServer({ model, voice, history = false }) {
  let session
  function end() {
    const s = session
    session = undefined
    if (!s) return
    clearTimeout(s.timer)
    s.controller.abort()
    s.answer?.(null)
    s.respond?.({ status: "exit" })
  }
  function begin(send) {
    end()
    const s = session = { id: randomUUID(), controller: new AbortController(), respond: send }
    const cards = []
    function deliver(data) {
      if (s !== session) return
      const respond = s.respond
      s.respond = null
      s.prompt = [...cards.map(card => card.message), data.prompt].filter(Boolean).join(" ")
      respond({ id: s.id, cards: cards.splice(0), ...data })
    }
    runCoach({
      model, history, explore, signal: s.controller.signal,
      ask: question => new Promise(resolve => {
        s.answer = resolve
        deliver(question)
      }),
      show: card => { cards.push(card) }
    }).then(result => {
      deliver(result)
      if (session === s) end()
    }).catch(() => { if (s === session) end() })
    s.timer = setTimeout(() => { if (s === session) end() }, 600000).unref()
  }
  const server = createServer(async (req, res) => {
    const host = "127.0.0.1:" + server.address().port
    res.setHeader("Cache-Control", "no-store")
    res.setHeader("Content-Security-Policy", "default-src 'self'; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
    const send = data => {
      res.setHeader("Content-Type", "application/json")
      res.end(JSON.stringify(data))
    }
    function fail(code) { res.writeHead(code).end() }
    if (req.headers.host !== host) return fail(403)
    if (req.method === "GET" && [ "/", "/talk" ].includes(req.url) && existsSync(home)) {
      res.setHeader("Content-Type", "text/html; charset=utf-8")
      res.setHeader("Content-Security-Policy", "default-src 'self'; connect-src 'self' wss://*.elevenlabs.io https://*.elevenlabs.io; media-src 'self' blob:; worker-src 'self' blob:; script-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'none'")
      return res.end(readFileSync(home))
    }
    if (req.method === "GET" && /^\/(assets\/[\w-]+\.(js|css|png|svg)|course\.svg|two-learners\.png|favicon\.svg)$/.test(req.url)) {
      const file = new URL("../dist" + req.url, import.meta.url)
      if (!existsSync(file)) return fail(404)
      res.setHeader("Content-Type", { js: "text/javascript", css: "text/css", png: "image/png", svg: "image/svg+xml" }[req.url.split(".").pop()])
      return res.end(readFileSync(file))
    }
    if (req.method === "GET" && ["/", "/coach", "/practice.js"].includes(req.url)) {
      res.setHeader("Content-Type", req.url !== "/practice.js" ? "text/html; charset=utf-8" : "text/javascript; charset=utf-8")
      return res.end(req.url === "/practice.js" ? script : page)
    }
    if (req.method !== "POST" || req.headers.origin !== "http://" + host) return fail(403)
    try {
      if (req.url === "/market") return send(await marketResponse(req))
      if (req.url === "/config") return send({ model: !!model, mic: !!voice, speaker: !!voice?.speak, ...(agentId && { live: true }) })
      if (agentId && req.url === "/voice-session") {
        try {
          return send(await connectAgent())
        } catch (error) {
          const reason = error.statusCode === 404 ? "agent_unavailable"
            : [401,403].includes(error.statusCode) ? "agent_access"
            : error.statusCode === 429 ? "agent_limit" : "agent_connection"
          res.statusCode = 502
          return send({ error: reason })
        }
      }
      if (agentId && req.url.startsWith("/exercise/")) {
        const chunks = []
        let size = 0
        for await (const chunk of req) {
          size += chunk.length
          if (size > 512) return fail(413)
          chunks.push(chunk)
        }
        const raw = Buffer.concat(chunks).toString().trim()
        const options = raw ? JSON.parse(raw) : {}
        return send(await voiceTool(req.url.slice(10), options))
      }
      if (req.url === "/start") return begin(send)
      const s = session
      if (!s || req.headers["x-session"] !== s.id) return fail(409)
      if (req.url === "/exit") { end(); return send({}) }
      if (!s.answer || s.busy) return fail(409)
      s.busy = true
      try {
        const chunks = []
        let size = 0
        for await (const chunk of req) {
          size += chunk.length
          if (size > (req.url === "/listen" ? 2000000 : 1024)) return fail(413)
          chunks.push(chunk)
        }
        if (s !== session) return fail(409)
        if (req.url === "/answer") {
          const answer = s.answer
          s.answer = null
          s.respond = send
          return answer(Buffer.concat(chunks).toString())
        }
        if (req.url === "/listen" && voice) {
          const type = req.headers["content-type"]?.split(";")[0]
          const text = await voice.transcribe(new Blob(chunks, { type }))
          return s === session ? send({ text }) : fail(409)
        }
        if (req.url === "/speak" && voice?.speak) {
          const audio = await voice.speak(s.prompt)
          if (s !== session) return fail(409)
          res.setHeader("Content-Type", "audio/mpeg")
          return res.end(audio)
        }
        fail(404)
      } finally { s.busy = false }
    } catch { fail(502) }
  })
  server.on("close", end)
  return server
}

if (import.meta.main) {
  const server = practiceServer({
    model: createModel(), voice: createVoice(), history: process.env.BHAROSA_HISTORY === "true"
  })
  server.listen(8787, "127.0.0.1", () => console.log("Bharosa practice at http://127.0.0.1:8787"))
}
