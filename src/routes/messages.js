const router = require("express").Router()
const { getConversationById, touchConversation } = require("../db/conversations")
const { getMessagesByConversation, createMessage } = require("../db/messages")
const { touchProject } = require("../db/projects")
const { generateReply } = require("../llm")

router.get("/conversations/:id/messages", (req, res) => {
  const conversationId = Number(req.params.id)

  if (!Number.isInteger(conversationId)) {
    return res.status(400).json({ error: "Id non valido" })
  }

  const conversation = getConversationById(conversationId)

  if (!conversation) {
    return res.status(404).json({ error: "Conversazione non trovata" })
  }

  const messages = getMessagesByConversation(conversationId)
  res.status(200).json(messages)
})

// Salva il messaggio utente, chiede la risposta a Ollama, salva la risposta e restituisce entrambi i messaggi
router.post("/conversations/:id/messages", (req, res) => {
  const conversationId = Number(req.params.id)

  if (!Number.isInteger(conversationId)) {
    return res.status(400).json({ error: "Id non valido" })
  }

  const conversation = getConversationById(conversationId)

  if (!conversation) {
    return res.status(404).json({ error: "Conversazione non trovata" })
  }

  const submittedContent = req.body.content

  if (typeof submittedContent !== "string") {
    return res.status(400).json({ error: "Il contenuto del messaggio è obbligatorio" })
  }

  const content = submittedContent.trim()

  if (!content) {
    return res.status(400).json({ error: "Il contenuto del messaggio è obbligatorio" })
  }

  const userMessage = createMessage(conversationId, "user", content)

  generateReply(content, conversation)
    .then(replyText => {
      const assistantMessage = createMessage(conversationId, "assistant", replyText)
      // Aggiorna i timestamp prima di rispondere, così la sidebar legge i valori nuovi
      touchConversation(conversationId)
      touchProject(conversation.project_id)
      res.status(201).json({ userMessage, assistantMessage })
    })
    .catch(err => {
      console.error("LLM error:", err.message)
      // aggiorniamo comunque i timestamp e restituiamo il messaggio salvato
      touchConversation(conversationId)
      touchProject(conversation.project_id)
      res.status(503).json({
        error: "Servizio LLM non disponibile, riprova",
        userMessage
      })
    })
})

module.exports = router
