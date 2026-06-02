// Legge il corpo JSON e, se la risposta non e ok, lancia con il messaggio del server.
function readJsonOrThrow(response) {
  return response.json().then(data => {
    if (!response.ok) {
      let messaggioErrore = data.error
      if (!messaggioErrore) {
        messaggioErrore = "Richiesta fallita"
      }
      const err = new Error(messaggioErrore)
      err.data = data 
      throw err
    }

    return data
  })
}

// ---- Progetti ----

function apiGetProjects() {
  return fetch("/api/projects")
    .then(readJsonOrThrow)
}

function apiCreateProject(name, description) {
  return fetch("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description })
  })
    .then(readJsonOrThrow)
}

function apiUpdateProject(id, name, description) {
  return fetch(`/api/projects/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description })
  })
    .then(readJsonOrThrow)
}

// DELETE risponde 204 senza corpo
function apiDeleteProject(id) {
  return fetch(`/api/projects/${id}`, {
    method: "DELETE"
  })
    .then(response => {
      if (!response.ok) {
        return response.json().then(data => {
          let messaggioErrore = data.error
          if (!messaggioErrore) {
            messaggioErrore = "Richiesta fallita"
          }
          throw new Error(messaggioErrore)
        })
      }
    })
}

// ---- Conversazioni ----

function apiGetConversations(projectId) {
  return fetch(`/api/projects/${projectId}/conversations`)
    .then(readJsonOrThrow)
}

function apiCreateConversation(projectId, topic) {
  return fetch(`/api/projects/${projectId}/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic })
  })
    .then(readJsonOrThrow)
}

// ---- Messaggi ----

function apiGetMessages(conversationId) {
  return fetch(`/api/conversations/${conversationId}/messages`)
    .then(readJsonOrThrow)
}

function apiSendMessage(conversationId, content) {
  return fetch(`/api/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content })
  })
    .then(readJsonOrThrow)
}
