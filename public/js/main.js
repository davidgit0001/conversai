// ---- Variabili ----

let projects = []
let conversations = []
let currentProjectId = null
let currentConversationId = null

// ---- Riferimenti DOM ----

const projectListEl = document.querySelector("#project-list")
const conversationListEl = document.querySelector("#conversation-list")
const promptForm = document.querySelector("#prompt-form")
const promptInput = document.querySelector("#prompt-input")
const btnSend = document.querySelector("#btn-send")
const btnNewProject = document.querySelector("#btn-new-project")
const btnNewConversation = document.querySelector("#btn-new-conversation")
const sidebarToggle = document.querySelector("#sidebar-toggle")
const sidebar = document.querySelector("#sidebar")

// Carica i progetti all'avvio
loadProjects()

// ---- Event listener ----

projectListEl.addEventListener("click", (event) => {
  const editBtn = event.target.closest("[data-action='edit-project']")
  if (editBtn) {
    handleEditProject(Number(editBtn.dataset.projectId))
    return
  }

  const deleteBtn = event.target.closest("[data-action='delete-project']")
  if (deleteBtn) {
    handleDeleteProject(Number(deleteBtn.dataset.projectId))
    return
  }

  const btn = event.target.closest("button[data-project-id]")
  if (btn) {
    selectProject(Number(btn.dataset.projectId))
    return
  }
})

// Event delegation per le conversazioni
conversationListEl.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-conversation-id]")
  if (btn) {
    selectConversation(Number(btn.dataset.conversationId))
    closeSidebarOnMobile()
  }
})

promptForm.addEventListener("submit", (event) => {
  event.preventDefault()
  handleSendMessage()
})

btnNewProject.addEventListener("click", handleNewProject)
btnNewConversation.addEventListener("click", handleNewConversation)

sidebarToggle.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("is-visible")
  sidebarToggle.setAttribute("aria-expanded", String(isOpen))
})

// Sopra il breakpoint mobile il toggle è nascosto e la sidebar è sempre visibile
const mobileQuery = window.matchMedia("(max-width: 639px)")
function syncSidebarAria() {
  if (!mobileQuery.matches) {
    sidebar.classList.remove("is-visible")
    sidebarToggle.setAttribute("aria-expanded", "false")
  }
}
mobileQuery.addEventListener("change", syncSidebarAria)

// ---- Caricamento dati ----

function loadProjects() {
  apiGetProjects()
    .then(data => {
      projects = data
      renderProjectList(projects, currentProjectId)
    })
    .catch(() => {
      showStatus("Errore nel caricamento dei progetti", true)
    })
}

function loadConversations(projectId) {
  apiGetConversations(projectId)
    .then(data => {
      conversations = data
      renderConversationList(conversations, currentConversationId)
    })
    .catch(() => {
      showStatus("Errore nel caricamento delle conversazioni", true)
    })
}

// ---- Selezione ----

function selectProject(id) {
  currentProjectId = id
  currentConversationId = null
  renderProjectList(projects, currentProjectId)
  btnNewConversation.disabled = false
  showWelcomeScreen()
  loadConversations(id)
}

// Cerca la conversazione nell'array locale invece di fare una GET
function selectConversation(id) {
  currentConversationId = id
  renderConversationList(conversations, currentConversationId)

  const conv = conversations.find(c => c.id === id)
  showChatArea(conv.topic)

  apiGetMessages(id)
    .then(messages => {
      renderMessageList(messages)
      promptInput.focus()
    })
    .catch(() => {
      showStatus("Errore nel caricamento dei messaggi", true)
    })
}

// ---- Azioni utente ----

// Invia messaggio e attende risposta LLM
function handleSendMessage() {
  const content = promptInput.value.trim()
  if (!content) {
    return
  }

  const sentToConversationId = currentConversationId
  btnSend.disabled = true

  apiSendMessage(sentToConversationId, content)
    .then(result => {
      promptInput.value = ""
      if (sentToConversationId === currentConversationId) {
        appendMessage(result.userMessage)
        appendMessage(result.assistantMessage)
      }
    })
    .catch((error) => {
      // readJsonOrThrow lancia con il messaggio { error } del server.
      if (error.data && error.data.userMessage && sentToConversationId === currentConversationId) {
        appendMessage(error.data.userMessage)
      }
      showStatus(error.message, true)
    })
    .then(() => {
      btnSend.disabled = false
      promptInput.focus()
      loadConversations(currentProjectId)
      loadProjects()
    })
}

// Aggiunge il progetto creato in testa all'array locale
function handleNewProject() {
  const name = prompt("Nome del nuovo progetto:")
  if (!name || !name.trim()) {
    return
  }
  let description = prompt("Descrizione (opzionale):")
  if (description) {
    description = description.trim()
  } else {
    description = null
  }

  apiCreateProject(name.trim(), description)
    .then(project => {
      projects.unshift(project)
      selectProject(project.id)
      showStatus("Progetto creato", false)
    })
    .catch(() => {
      showStatus("Errore nella creazione del progetto", true)
    })
}

// Aggiunge la conversazione creata in testa all'array locale
function handleNewConversation() {
  const topic = prompt("Topic della nuova conversazione:")
  if (!topic || !topic.trim()) {
    return
  }

  apiCreateConversation(currentProjectId, topic.trim())
    .then(conv => {
      conversations.unshift(conv)
      selectConversation(conv.id)
      showStatus("Conversazione creata", false)
    })
    .catch(() => {
      showStatus("Errore nella creazione della conversazione", true)
    })
}

function handleEditProject(id) {
  const project = projects.find(p => p.id === id)
  const newName = prompt("Nuovo nome del progetto:", project.name)
  if (!newName || !newName.trim()) {
    return
  }
  // La descrizione attuale precompila il prompt
  let currentDescription = project.description
  if (!currentDescription) {
    currentDescription = ""
  }
  let newDescription = prompt("Descrizione (opzionale):", currentDescription)
  if (newDescription) {
    newDescription = newDescription.trim()
  } else {
    newDescription = null
  }

  apiUpdateProject(id, newName.trim(), newDescription)
    .then(() => {
      loadProjects()
      showStatus("Progetto modificato", false)
    })
    .catch(() => {
      showStatus("Errore nella modifica del progetto", true)
    })
}

// Elimina progetto e resetta lo stato
function handleDeleteProject(id) {
  const project = projects.find(p => p.id === id)
  if (!confirm(`Eliminare il progetto "${project.name}" e tutte le sue conversazioni?`)) {
    return
  }

  apiDeleteProject(id)
    .then(() => {
      if (currentProjectId === id) {
        currentProjectId = null
        currentConversationId = null
        conversations = []
        renderConversationList([], null)
        btnNewConversation.disabled = true
        showWelcomeScreen()
      }
      loadProjects()
      showStatus("Progetto eliminato", false)
    })
    .catch(() => {
      showStatus("Errore nell'eliminazione del progetto", true)
    })
}

// Chiude la sidebar su schermi piccoli dopo una selezione
function closeSidebarOnMobile() {
  sidebar.classList.remove("is-visible")
  sidebarToggle.setAttribute("aria-expanded", "false")
}
