// Integrazione con Ollama per la generazione delle risposte
const LLM_URL = "http://llm:11434"
const LLM_MODEL = "gemma3:270m"
const LLM_TIMEOUT_MS = 20000

// Invia il prompt a Ollama e restituisce il testo della risposta
function generateReply(prompt, conversation) {
  const body = JSON.stringify({
    model: LLM_MODEL,
    prompt: `Topic: ${conversation.topic}\n\nUtente: ${prompt}\n\nAssistente:`,
    stream: false
  })

  // Timeout per evitare attese infinite se Ollama non risponde
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS)

  return fetch(`${LLM_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    signal: controller.signal
  })
    .then(response => {
      clearTimeout(timeoutId)
      if (!response.ok) {
        throw new Error(`Ollama HTTP ${response.status}`)
      }
      return response.json()
    })
    .then(data => data.response.trim())
}

module.exports = { generateReply }
