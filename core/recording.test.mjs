import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"

test("Exit during recording stops the simulated microphone without uploading", async () => {
  const elements = new Map(), requests = []
  let stopped = false
  let destination
  function element() {
    return { append() {}, replaceChildren() {}, setAttribute() {}, querySelectorAll() { return [] }, focus() {} }
  }
  const context = {
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, element())
        return elements.get(id)
      },
      createElement: element
    },
    window: { addEventListener() {}, scrollTo() {}, MediaRecorder: true },
    location: { replace(path) { destination = path } },
    navigator: { mediaDevices: { async getUserMedia() {
      return { getTracks: () => [{ stop() { stopped = true } }] }
    } } },
    MediaRecorder: class {
      constructor(stream) { this.stream = stream }
      start() { this.state = "recording" }
      stop() { this.state = "inactive"; queueMicrotask(() => this.onstop()) }
    },
    setTimeout, clearTimeout,
    async fetch(path) {
      requests.push(path)
      return Response.json(path === "/config" ? { model: true, mic: true } : { id: "demo", prompt: "Example" })
    }
  }
  const source = readFileSync(new URL("./practice.js", import.meta.url), "utf8")
  const buttons = []
  context.document.getElementById("controls").append = b => buttons.push(b)
  await runInNewContext("(async () => {" + source + "\n})()", context)
  await buttons.find(b => b.textContent === "Start guided practice").onclick()
  await buttons.find(b => b.textContent === "Record a reply").onclick()
  elements.get("exit").onclick()
  await new Promise(resolve => setImmediate(resolve))
  assert.ok(stopped)
  assert.equal(destination, "/")
  assert.ok(requests.includes("/exit"))
  assert.ok(!requests.includes("/listen"))
})
