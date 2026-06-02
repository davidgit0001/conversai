// Query preparate per la tabella projects
const db = require("./index")

const stmts = {
  getAll: db.prepare("SELECT * FROM projects ORDER BY updated_at DESC"),
  getById: db.prepare("SELECT * FROM projects WHERE id = ?"),
  create: db.prepare(
    "INSERT INTO projects (name, description) VALUES (@name, @description)"
  ),
  update: db.prepare(
    "UPDATE projects SET name = @name, description = @description, updated_at = datetime('now') WHERE id = @id"
  ),
  remove: db.prepare("DELETE FROM projects WHERE id = ?"),
  touch: db.prepare("UPDATE projects SET updated_at = datetime('now') WHERE id = ?")
}

function getAllProjects() {
  return stmts.getAll.all()
}

function getProjectById(id) {
  return stmts.getById.get(id)
}

function createProject(name, description) {
  // Una descrizione assente o vuota viene salvata come NULL
  if (!description) {
    description = null
  }
  const info = stmts.create.run({ name, description })
  return stmts.getById.get(info.lastInsertRowid)
}

function updateProject(id, name, description) {
  if (!description) {
    description = null
  }
  stmts.update.run({ id, name, description })
  return stmts.getById.get(id)
}

// Restituisce true se il progetto esisteva ed è stato eliminato
function deleteProject(id) {
  const info = stmts.remove.run(id)
  return info.changes > 0
}

// Aggiorna updated_at quando arriva un nuovo messaggio
function touchProject(id) {
  stmts.touch.run(id)
}

module.exports = {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  touchProject
}
