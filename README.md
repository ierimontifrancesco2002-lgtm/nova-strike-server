# Nova Strike – server online

Server WebSocket per le partite online 5 contro 5 di Nova Strike.

- Avvio locale: `npm install` e poi `npm start` (porta 8787, oppure la variabile `PORT`).
- Hugging Face Spaces (gratis, senza carta): Space di tipo **Docker** con `Dockerfile`, `server.js`, `package.json`, `package-lock.json`.
- Render.com: si configura da solo grazie a `render.yaml`.
- Aprendo l'indirizzo del server nel browser si vede `{"ok":true,...}` con il numero di stanze e giocatori.
