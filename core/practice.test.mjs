import test from "node:test"
import assert from "node:assert/strict"
import { createVoice } from "./voice.mjs"
import { practiceServer } from "./server.mjs"
import { evidenceFor } from "./evidence.mjs"

test("historical example requires opt-in, compounds accurately and stays out of bank timing", () => {
  assert.equal(evidenceFor("growth").length, 1)
  assert.equal(evidenceFor("access", true).length, 1)
  const card = evidenceFor("recovery", true)[1]
  assert.match(card.message, /₹487\.30.*₹865\.40/)
  assert.ok(card.source.startsWith("https://niftyindices.com/"))
})

test("voice is optional and never sends empty or oversized recordings", async () => {
  assert.equal(createVoice({}), null)
  const voice = createVoice({ ELEVENLABS_API_KEY: "dummy" }, () => assert.fail())
  assert.equal(voice.speak, null)
  for (const size of [0, 2000001]) {
    await assert.rejects(voice.transcribe(new Blob([new Uint8Array(size)], { type: "audio/webm" })), /Invalid clip/)
  }
})

test("local practice • origin, prompt-only narration, consent before inference, correction, exit", async t => {
  const calls = [], texts = []
  const voice = createVoice({ ELEVENLABS_API_KEY: "secret-example", ELEVENLABS_VOICE_ID: "demo" },
    async (url, init) => {
      assert.equal(init.headers["xi-api-key"], "secret-example")
      if (url.endsWith("speech-to-text")) {
        assert.equal(init.body.get("model_id"), "scribe_v2")
        assert.equal(init.body.get("file").size, 3)
        return Response.json({ text: "raw transcript" })
      }
      texts.push(JSON.parse(init.body).text)
      return new Response("mp3", { headers: { "content-type": "audio/mpeg" } })
    })
  const server = practiceServer({ voice, model({ data }) {
    calls.push(data)
    return '{"topics":["recovery"]}'
  } })
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve))
  t.after(() => server.close())
  const origin = "http://127.0.0.1:" + server.address().port
  let id = ""
  const post = (path, body) => fetch(origin + path, { method: "POST", body,
    headers: { origin, "x-session": id } })
  for (const path of ["/", "/coach", "/practice.js"]) {
    const response = await fetch(origin + path)
    assert.equal(response.status, 200)
    if (path === "/coach") assert.match(response.headers.get("content-type"), /^text\/html/)
    assert.ok(!(await response.text()).includes("secret-example"))
  }
  assert.equal((await fetch(origin + "/.env")).status, 403)
  assert.equal((await fetch(origin + "/start", { method: "POST" })).status, 403)
  assert.deepEqual(await (await post("/config")).json(), { model: true, mic: true, speaker: true })
  const first = await (await post("/start")).json()
  assert.equal((await post("/speak")).status, 409)
  id = first.id
  assert.equal(await (await post("/speak", "arbitrary text")).text(), "mp3")
  assert.deepEqual(texts, [first.prompt])
  const transcript = await (await post("/listen", new Blob(["abc"], { type: "audio/webm;codecs=opus" }))).json()
  assert.equal(transcript.text, "raw transcript")
  assert.equal(calls.length, 0)
  await post("/answer", "edited reply")
  assert.equal(calls[0].text, "edited reply")
  await post("/answer", "change")
  const context = await (await post("/answer", "access")).json()
  assert.match(context.cards[0].message, /credit/)
  await post("/answer", "neither")
  const scene = await (await post("/answer", "story")).json()
  assert.ok(scene.options.hold)
  await post("/exit")
  assert.equal((await post("/answer", "hold")).status, 409)
})
