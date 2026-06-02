const router = require("express").Router()
const { getProjectById } = require("../db/projects")
const {
  getConversationsByProject,
  createConversation
} = require("../db/conversations")

router.get("/projects/:id/conversations", (req, res) => {
  const projectId = Number(req.params.id)

  if (!Number.isInteger(projectId)) {
    return res.status(400).json({ error: "Id non valido" })
  }

  const project = getProjectById(projectId)

  if (!project) {
    return res.status(404).json({ error: "Progetto non trovato" })
  }

  const conversations = getConversationsByProject(projectId)
  res.status(200).json(conversations)
})

router.post("/projects/:id/conversations", (req, res) => {
  const projectId = Number(req.params.id)

  if (!Number.isInteger(projectId)) {
    return res.status(400).json({ error: "Id non valido" })
  }

  const project = getProjectById(projectId)

  if (!project) {
    return res.status(404).json({ error: "Progetto non trovato" })
  }

  const submittedTopic = req.body.topic

  if (typeof submittedTopic !== "string") {
    return res.status(400).json({ error: "Il topic della conversazione è obbligatorio" })
  }

  const topic = submittedTopic.trim()

  if (!topic) {
    return res.status(400).json({ error: "Il topic della conversazione è obbligatorio" })
  }

  const conversation = createConversation(projectId, topic)
  res.status(201).json(conversation)
})

module.exports = router
