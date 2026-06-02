const router = require("express").Router()
const {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject
} = require("../db/projects")

router.get("/projects", (req, res) => {
  const projects = getAllProjects()
  res.status(200).json(projects)
})

router.post("/projects", (req, res) => {
  const submittedName = req.body.name

  if (typeof submittedName !== "string") {
    return res.status(400).json({ error: "Il nome del progetto è obbligatorio" })
  }

  const name = submittedName.trim()

  if (!name) {
    return res.status(400).json({ error: "Il nome del progetto è obbligatorio" })
  }

  let description = null
  if (typeof req.body.description === "string") {
    description = req.body.description.trim()
  }

  const project = createProject(name, description)
  res.status(201).json(project)
})

router.put("/projects/:id", (req, res) => {
  const id = Number(req.params.id)

  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Id non valido" })
  }

  const existing = getProjectById(id)

  if (!existing) {
    return res.status(404).json({ error: "Progetto non trovato" })
  }

  const submittedName = req.body.name

  if (typeof submittedName !== "string") {
    return res.status(400).json({ error: "Il nome del progetto è obbligatorio" })
  }

  const name = submittedName.trim()

  if (!name) {
    return res.status(400).json({ error: "Il nome del progetto è obbligatorio" })
  }

  // PUT sostituisce la risorsa
  let description = null
  if (typeof req.body.description === "string" && req.body.description.trim()) {
    description = req.body.description.trim()
  }

  const project = updateProject(id, name, description)
  res.status(200).json(project)
})

router.delete("/projects/:id", (req, res) => {
  const id = Number(req.params.id)

  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Id non valido" })
  }

  const deleted = deleteProject(id)

  if (!deleted) {
    return res.status(404).json({ error: "Progetto non trovato" })
  }

  res.status(204).end()
})

module.exports = router
