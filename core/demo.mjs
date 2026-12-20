import { createInterface } from "node:readline/promises"
import { runCoach } from "./coach.mjs"
import { createModel } from "./model.mjs"
import { explore } from "./conversation.mjs"

const ui = createInterface({ input: process.stdin, output: process.stdout })
console.log("Practice • fictional money. Fictional scripts only. No personal or account details. Type /exit to leave.")
try {
  const result = await runCoach({
    model: createModel(),
    explore,
    history: process.env.BHAROSA_HISTORY === "true",
    async ask({ prompt, options }) {
      console.log("\n" + prompt)
      if (options) console.table(options)
      while (true) {
        const line = (await ui.question("> ")).trim()
        if (line === "/exit") return null
        if (line && line.length <= 160 && (!options || Object.hasOwn(options, line))) return line
        console.log(options ? "Enter a listed ID." : "Use 1 to 160 characters.")
      }
    },
    show({ message, outcome, source }) {
      console.log(message)
      if (source) console.log(source)
      if (outcome) {
        console.log("Day 30 fee ₹10,000 • amounts in rupees")
        console.table(outcome.endings)
      }
    }
  })
  console.log(result.status, result.message ?? "")
  if (result.status === "unavailable") process.exitCode = 1
} finally {
  ui.close()
}
