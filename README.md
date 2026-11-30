# test-coolify

Application Node.js minimaliste (zéro dépendance externe) conçue pour tester un déploiement en 1 clic sur **Coolify** via Nixpacks.

## Lancer en local

```bash
npm start
```

Le serveur démarre sur `http://localhost:3000` (ou le port défini dans `PORT`).

## Endpoints disponibles

- `GET /` — Interface web de démonstration avec télémétrie en direct
- `GET /api/status` — Statut du conteneur, hostname, runtime Node.js, compteur de requêtes et métadonnées Coolify (`COOLIFY_BRANCH`, `COOLIFY_URL`, `SOURCE_COMMIT`)
- `GET /health` — Healthcheck JSON (`{ "status": "ok", "timestamp": "..." }`)

## Déployer sur Coolify

1. Dans Coolify : **+ New Resource → Application → Public Repository**
2. Coller l'URL : `https://github.com/clemi6/test-coolify`
3. Laisser **Build Pack : Nixpacks** et définir **Port Exposes : `3000`**
4. Cliquer sur **Deploy**
