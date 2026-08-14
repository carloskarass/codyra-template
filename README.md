# Demo-App (codyra-template)

Starter Angular 20 de Codyra. Comparte IdP y API con KairAccess; no sustituye
ese frontend.

## Arranque

```bash
cd Codyra-Template
npm ci
npm start
```

Queda en **http://localhost:4210** (el 4200 lo usa KairAccess).

Login: Keycloak realm `kairaccess`, client `kairaccess-spa` (el mismo del
frontend). `npm start` espera Keycloak en `http://127.0.0.1:8080`. Si no hay
IdP local:

```bash
npm run start:hosted
```

Eso usa `https://keycloak.codyra.com.mx`. El origin `http://localhost:4210`
tiene que estar en los `redirectUris` del client.

`/api` se proxea al backend local en `localhost:3010` (igual que KairAccess).

## Qué hay

- `/dashboard` — entrada
- `/demo` — catálogo de componentes
- `/items` — CRUD de ejemplo **en memoria** (no es un recurso del backend)
- Perfil — popup en el header

## Subir

El remoto es `https://github.com/carloskarass/codyra-template.git`.
