#!/bin/sh
# Aspetta che Ollama sia raggiungibile
until wget -qO- http://llm:11434/api/tags >/dev/null 2>&1; do
  sleep 2
done

# Scarica il modello
wget -qO- --post-data '{"name":"gemma3:270m"}' http://llm:11434/api/pull >/dev/null 2>&1

# Avvia il server
exec node src/server.js