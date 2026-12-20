// Server/CLI only. Never import this adapter into a browser bundle.
export function createModel(env = process.env, request = fetch) {
  const { BHAROSA_CHAT_URL: url, BHAROSA_MODEL: model, BHAROSA_API_KEY: key } = env
  if (!url || !model) return null
  const endpoint = new URL(url)
  if (endpoint.protocol !== "https:" &&
      !(endpoint.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname))) {
    throw new Error("Use HTTPS or a local model server")
  }
  return async ({ system, data }, signal) => {
    const response = await request(endpoint, {
      method: "POST", redirect: "error", signal,
      headers: { "Content-Type": "application/json", ...(key ? { Authorization: "Bearer " + key } : {}) },
      body: JSON.stringify({
        model, messages: [{ role: "system", content: system },
          { role: "user", content: JSON.stringify(data) }]
      })
    })
    if (!response.ok) throw new Error("Model request failed")
    return (await response.json()).choices[0].message.content
  }
}
