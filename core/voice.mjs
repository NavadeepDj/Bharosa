export function createVoice(env = process.env, request = fetch) {
  const key = env.ELEVENLABS_API_KEY
  if (!key) return null
  const voice = env.ELEVENLABS_VOICE_ID
  async function post(path, body, headers = {}) {
    const result = await request("https://api.elevenlabs.io/v1/" + path, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(20000),
      headers: { "xi-api-key": key, ...headers }, body
    })
    if (!result.ok) throw new Error("Voice service unavailable")
    return result
  }
  return {
    async transcribe(audio) {
      const extension = { "audio/webm": "webm", "audio/mp4": "mp4", "audio/ogg": "ogg" }[audio.type]
      if (!extension || !audio.size || audio.size > 2000000) throw new Error("Invalid clip")
      const body = new FormData()
      body.set("model_id", env.ELEVENLABS_STT_MODEL || "scribe_v2")
      body.set("file", audio, "practice." + extension)
      const { text } = await (await post("speech-to-text", body)).json()
      if (typeof text !== "string" || !text.trim()) throw new Error("No speech")
      return text.trim()
    },
    speak: !voice ? null : async text => {
      const response = await post("text-to-speech/" + encodeURIComponent(voice),
        JSON.stringify({ text, model_id: env.ELEVENLABS_TTS_MODEL || "eleven_multilingual_v2" }),
        { "Content-Type": "application/json" })
      if (!response.headers.get("content-type")?.startsWith("audio/")) throw new Error("Invalid audio")
      return Buffer.from(await response.arrayBuffer())
    }
  }
}
