// Query preparate per la tabella messages
const db = require("./index")

const stmts = {
  getByConversation: db.prepare(
    "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC"
  ),
  getById: db.prepare("SELECT * FROM messages WHERE id = ?"),
  create: db.prepare(
    "INSERT INTO messages (conversation_id, role, content) VALUES (@conversation_id, @role, @content)"
  )
}

function getMessagesByConversation(conversationId) {
  return stmts.getByConversation.all(conversationId)
}

function createMessage(conversationId, role, content) {
  const info = stmts.create.run({
    conversation_id: conversationId,
    role,
    content
  })
  return stmts.getById.get(info.lastInsertRowid)
}

module.exports = {
  getMessagesByConversation,
  createMessage
}
