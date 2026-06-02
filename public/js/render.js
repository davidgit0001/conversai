// Ricostruisce la lista progetti nella sidebar.
function renderProjectList(projects, activeId) {
  const list = document.querySelector("#project-list")
  list.textContent = ""

  if (projects.length === 0) {
    const li = document.createElement("li")
    li.className = "nav-empty"
    li.textContent = "Nessun progetto"
    list.append(li)
    return
  }

  projects.forEach(project => {
    const li = document.createElement("li")
    const btn = document.createElement("button")
    btn.type = "button"
    btn.dataset.projectId = project.id

    const nameSpan = document.createElement("span")
    nameSpan.className = "project-name"
    nameSpan.textContent = project.name
    btn.append(nameSpan)

    if (project.description) {
      const descSpan = document.createElement("span")
      descSpan.className = "project-description"
      descSpan.textContent = project.description
      btn.append(descSpan)
    }

    if (Number(project.id) === Number(activeId)) {
      btn.setAttribute("aria-current", "page")
      btn.classList.add("is-active")

      const actions = document.createElement("span")
      actions.className = "nav-actions"

      const btnEdit = document.createElement("button")
      btnEdit.type = "button"
      btnEdit.className = "btn-icon"
      btnEdit.dataset.action = "edit-project"
      btnEdit.dataset.projectId = project.id
      btnEdit.setAttribute("aria-label", `Rinomina ${project.name}`)
      btnEdit.textContent = "✎"

      const btnDelete = document.createElement("button")
      btnDelete.type = "button"
      btnDelete.className = "btn-icon"
      btnDelete.dataset.action = "delete-project"
      btnDelete.dataset.projectId = project.id
      btnDelete.setAttribute("aria-label", `Elimina ${project.name}`)
      btnDelete.textContent = "×"

      actions.append(btnEdit)
      actions.append(btnDelete)
      li.append(btn)
      li.append(actions)
    } else {
      li.append(btn)
    }

    list.append(li)
  })
}

// Ricostruisce la lista conversazioni nella sidebar
function renderConversationList(conversations, activeId) {
  const list = document.querySelector("#conversation-list")
  list.textContent = ""

  if (conversations.length === 0) {
    const li = document.createElement("li")
    li.className = "nav-empty"
    li.textContent = "Nessuna conversazione"
    list.append(li)
    return
  }

  conversations.forEach(conv => {
    const li = document.createElement("li")
    const btn = document.createElement("button")
    btn.type = "button"
    btn.dataset.conversationId = conv.id
    btn.textContent = conv.topic

    if (Number(conv.id) === Number(activeId)) {
      btn.setAttribute("aria-current", "page")
      btn.classList.add("is-active")
    }

    li.append(btn)
    list.append(li)
  })
}

// Svuota e ricostruisce tutti i messaggi, poi scrolla in fondo
function renderMessageList(messages) {
  const list = document.querySelector("#message-list")
  list.textContent = ""

  messages.forEach(msg => {
    list.append(createMessageElement(msg))
  })

  list.scrollTop = list.scrollHeight
}

// Aggiunge un messaggio in fondo alla lista
function appendMessage(msg) {
  const list = document.querySelector("#message-list")
  list.append(createMessageElement(msg))
  list.scrollTop = list.scrollHeight
}

// Crea l'elemento DOM per un messaggio (utente o assistente)
function createMessageElement(msg) {
  const article = document.createElement("article")
  article.className = "message"
  article.dataset.messageAuthorRole = msg.role

  // Titolo nascosto per screen reader
  const heading = document.createElement("h3")
  heading.className = "visually-hidden"
  if (msg.role === "user") {
    heading.textContent = "Hai detto:"
  } else {
    heading.textContent = "ConversAI ha detto:"
  }

  const content = document.createElement("p")
  content.className = "message-content"
  content.textContent = msg.content

  const time = document.createElement("time")
  time.className = "message-time"
  time.textContent = formatTime(msg.created_at)

  article.append(heading)
  article.append(content)
  article.append(time)
  return article
}

// Converte un timestamp SQLite in formato "HH:MM" locale
function formatTime(dateStr) {
  const d = new Date(dateStr.replace(" ", "T") + "Z")
  const hh = String(d.getHours()).padStart(2, "0")
  const mm = String(d.getMinutes()).padStart(2, "0")
  return `${hh}:${mm}`
}

// Mostra un messaggio di stato temporaneo
function showStatus(text, isError) {
  const el = document.querySelector("#status-message")
  el.textContent = text
  if (isError) {
    el.className = "status-message is-error"
  } else {
    el.className = "status-message is-success"
  }
  el.hidden = false
  setTimeout(() => {
    el.hidden = true
    el.textContent = ""
  }, 4000)
}

// Passa dalla schermata di benvenuto all'area chat
function showChatArea(topic) {
  document.querySelector("#welcome-screen").hidden = true
  document.querySelector("#chat-area").hidden = false
  document.querySelector("#chat-topic").textContent = topic
  document.title = "ConversAI — " + topic
}

// Torna alla schermata di benvenuto
function showWelcomeScreen() {
  document.querySelector("#welcome-screen").hidden = false
  document.querySelector("#chat-area").hidden = true
  document.title = "ConversAI"
}
