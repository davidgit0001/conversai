# ConversAI

Applicazione web per la gestione di conversazioni con un assistente AI. Progetto per il corso di Applicazioni Web 2025/26, Università di Udine.

## Avvio

``` bash
docker compose up
```

Al primo avvio l'`entrypoint.sh` scarica il modello `gemma3:270m` da Ollama e poi avvia il server. L'app è raggiungibile su <http://localhost:3000>.

![](svg/diagramma-deployment.svg)

## Endpoint API

| Metodo | Path | Descrizione | Status |
|-----------------|-----------------------|-----------------|-----------------|
| GET | `/api/projects` | Lista progetti | 200 |
| POST | `/api/projects` | Crea progetto | 201, 400 |
| PUT | `/api/projects/:id` | Modifica progetto (nome e descrizione) | 200, 400, 404 |
| DELETE | `/api/projects/:id` | Elimina progetto | 204, 400, 404 |
| GET | `/api/projects/:id/conversations` | Lista conversazioni | 200, 400, 404 |
| POST | `/api/projects/:id/conversations` | Crea conversazione | 201, 400, 404 |
| GET | `/api/conversations/:id/messages` | Lista messaggi | 200, 400, 404 |
| POST | `/api/conversations/:id/messages` | Invia messaggio | 201, 400, 404, 503 |

## Schema del database

![](svg/diagramma-er.svg)

### Invio di un messaggio

`POST /api/conversations/:id/messages` — il messaggio utente viene persistito, inviato a Ollama, e la risposta dell'assistente salvata come secondo messaggio. Le date `updated_at` di conversazione e progetto vengono aggiornate.

![](svg/diagramma-flusso-messaggio.svg)