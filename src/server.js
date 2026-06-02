const express = require("express")
const projectsRouter = require("./routes/projects")
const conversationsRouter = require("./routes/conversations")
const messagesRouter = require("./routes/messages")
const { errorHandler } = require("./errors")

const app = express()
const port = 3000

// File statici (HTML, CSS, JS) dalla cartella public
app.use(express.static("public"))
// Parsing automatico del body JSON nelle richieste
app.use(express.json())

// Route API REST
app.use("/api", projectsRouter)
app.use("/api", conversationsRouter)
app.use("/api", messagesRouter)

// Gestione centralizzata degli errori
app.use(errorHandler)

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`)
})
