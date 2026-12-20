const el = id => document.getElementById(id)
const controls = el("controls"), cards = el("cards"), notice = el("notice")
let listenButton
let id = "", config, recorder, audio, generation = 0
async function post(path, body) {
  const response = await fetch("/" + path, { method: "POST", headers: { "X-Session": id }, body })
  if (!response.ok) throw Error()
  return path === "speak" ? response.blob() : response.json()
}
function stopAudio() {
  if (listenButton) listenButton.textContent = "Listen to coach"
  if (audio) { audio.pause(); URL.revokeObjectURL(audio.src); audio = null }
}
function clear() {
  generation++
  stopAudio()
  if (recorder?.state === "recording") recorder.stop()
  recorder?.stream.getTracks().forEach(track => track.stop())
  recorder = null
  controls.replaceChildren()
  cards.replaceChildren()
  notice.textContent = ""
}
function button(label, action, primary = false) {
  const b = document.createElement("button")
  b.textContent = label
  b.onclick = action
  if (primary) b.className = "primary"
  controls.append(b)
  return b
}
function lock(value, except) {
  for (const b of controls.querySelectorAll("button,textarea")) b.disabled = value && b !== except
}
function card({ message, outcome, source, label }) {
  const article = document.createElement("article")
  article.textContent = message
  if (source) {
    const link = document.createElement("a")
    link.href = source
    link.target = "_blank"
    link.rel = "noreferrer"
    link.textContent = label
    article.append(" ", link)
  }
  for (const end of outcome?.endings ?? []) {
    const row = document.createElement("p")
    row.textContent = (end.path === "fall" ? "Further fall" : "Rebound") +
      " · ₹" + end.value.toLocaleString("en-IN") + " · ₹" + end.gap.toLocaleString("en-IN") + " short of the ₹10,000 fee" +
      (outcome.choice === "sell" ? " (if held ₹" + end.ifHeld.toLocaleString("en-IN") + ")" : "")
    article.append(row)
  }
  if (outcome) article.append("Bank credit timing depends on the scheme’s payout terms.")
  cards.append(article)
}
function voiceInput(field) {
  if (!config.mic || !navigator.mediaDevices || !window.MediaRecorder) return
  const turn = generation
  const mic = button("Record a reply", async () => {
    if (recorder?.state === "recording") { recorder.stop(); return }
    stopAudio()
    lock(true)
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (turn !== generation) { stream.getTracks().forEach(t => t.stop()); return }
      const rec = recorder = new MediaRecorder(stream)
      const chunks = []
      let discarded = false
      const discard = button("Discard recording", () => {
        discarded = true
        if (rec.state === "recording") rec.stop()
      })
      const started = Date.now()
      const tick = () => {
        if (turn !== generation || rec.state !== "recording") return
        notice.textContent = "Recording · " + Math.floor((Date.now()-started)/1000) + " / 20 seconds"
        clock = setTimeout(tick, 1000)
      }
      let clock
      rec.ondataavailable = e => chunks.push(e.data)
      const timer = setTimeout(() => { if (rec.state === "recording") rec.stop() }, 20000)
      rec.onstop = async () => {
        clearTimeout(timer)
        clearTimeout(clock)
        stream.getTracks().forEach(t => t.stop())
        if (turn !== generation) return
        discard.remove()
        if (discarded) { lock(false); mic.textContent = "Record a reply"; notice.textContent = "Recording discarded."; return }
        lock(true)
        notice.textContent = "Turning your recording into text…"
        try {
          const result = await post("listen", new Blob(chunks, { type: rec.mimeType }))
          if (turn !== generation) return
          field.value = result.text
          field.oninput()
          notice.textContent = "Review your words and edit before sending."
        } catch {
          if (turn === generation) notice.textContent = "Couldn’t transcribe. You can type your reply."
        } finally {
          if (turn === generation) { lock(false); mic.textContent = "Record a reply"; field.focus() }
        }
      }
      rec.start()
      mic.disabled = false
      mic.textContent = "Stop and transcribe"
      tick()
    } catch {
      stream?.getTracks().forEach(t => t.stop())
      if (turn === generation) { lock(false); notice.textContent = "Microphone unavailable. You can type instead." }
    }
  })
}
async function advance(path, value) {
  clear()
  const turn = generation
  el("prompt").textContent = path === "start" ? "Opening your practice…" : "Preparing the next step…"
  let result
  try { result = await post(path, value) }
  catch { result = { status: "expired", message: "Session interrupted. Start again when you’re ready." } }
  if (turn !== generation) return
  id = result.id || ""
  result.cards?.forEach(card)
  el("prompt").textContent = result.prompt || result.message || "Let’s pause here."
  el("prompt").focus()
  window.scrollTo(0, 0)
  if (result.status) { id = ""; button(result.status === "unavailable" ? "Retry coaching" : "Practise again", () => advance("start")); return }
  if (config.speaker) listenButton = button("Listen to coach", async () => {
    if (audio) { stopAudio(); return }
    lock(true)
    stopAudio()
    try {
      const blob = await post("speak")
      if (turn !== generation) return
      audio = new Audio(URL.createObjectURL(blob))
      audio.onended = stopAudio
      listenButton.textContent = "Stop playback"
      await audio.play()
    } catch { if (turn === generation) notice.textContent = "Audio unavailable. Read the question above." }
    finally { if (turn === generation) lock(false) }
  })
  if (result.options) {
    for (const [key, label] of Object.entries(result.options)) button(label, () => advance("answer", key))
  } else {
    const field = document.createElement("textarea")
    field.value = ""
    field.rows = 3
    field.placeholder = "Your answer · up to 160 characters"
    field.setAttribute("aria-labelledby", "prompt")
    const count = document.createElement("small")
    field.oninput = () => { count.textContent = (160 - field.value.length) + " characters remaining" }
    field.oninput()
    controls.append(field, count)
    voiceInput(field)
    button("Send answer", () => {
      const text = field.value.trim()
      if (!text || text.length > 160) { notice.textContent = "Use 1 to 160 characters."; return }
      advance("answer", text)
    }, true)
  }
}
function exit() {
  if (id) fetch("/exit", { method: "POST", headers: { "X-Session": id }, keepalive: true }).catch(() => {})
  clear()
  id = ""
}
el("exit").onclick = () => { exit(); location.replace("/") }
window.addEventListener("pagehide", exit)
config = await post("config").catch(() => ({}))
el("privacy").hidden = !config.mic
if (config.model) button("Start guided practice", () => advance("start"), true)
else {
  el("mode").textContent = "Guided practice unavailable"
  el("prompt").textContent = "You can still try the self-guided story."
  button("Retry connection", () => location.reload())
}
