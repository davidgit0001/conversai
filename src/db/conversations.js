// Query preparate per la tabella conversations
const db = require("./index")

const stmts = {
  getByProject: db.prepare(
    "SELECT * FROM conversations WHERE project_id = ? ORDER BY updated_at DESC"
  ),
  getById: db.prepare("SELECT * FROM conversations WHERE id = ?"),
  create: db.prepare(
    "INSERT INTO conversations (project_id, topic) VALUES (@project_id, @topic)"
  ),
  touch: db.prepare(
    "UPDATE conversations SET updated_at = datetime('now') WHERE id = ?"
  )
}

function getConversationsByProject(projectId) {
  return stmts.getByProject.all(projectId)
}

function getConversationById(id) {
  return stmts.getById.get(id)
}

function createConversation(projectId, topic) {
  const info = stmts.create.run({ project_id: projectId, topic })
  return stmts.getById.get(info.lastInsertRowid)
}

// Aggiorna updated_at quando arriva un nuovo messaggio
function touchConversation(id) {
  stmts.touch.run(id)
}

module.exports = {
  getConversationsByProject,
  getConversationById,
  createConversation,
  touchConversation
}
