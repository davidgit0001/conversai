function errorHandler(err, req, res, next) {
  console.error(err.stack || err.message || err)
  res.status(500).json({ error: "Errore interno del server" })
}

module.exports = { errorHandler }
