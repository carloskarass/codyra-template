# Demo-App (codyra-template)

Starter Angular 20 de Codyra. Entra con el **mismo Keycloak que KairAccess**
(realm `kairaccess`, client `kairaccess-spa`). No sustituye ese frontend.

## Arranque

```bash
cd Codyra-Template
npm ci
npm start
```

Queda en **http://localhost:4210** (el 4200 lo usa KairAccess).

`npm start` usa el IdP de producción: **https://keycloak.codyra.com.mx**
(el mismo de https://kairaccess.codyra.com.mx). El login redirige ahí y
vuelve al template con Authorization Code + PKCE.

Si tenés Keycloak local en `:8080`:

```bash
npm run start:local
```

El client `kairaccess-spa` tiene que permitir estos orígenes (Valid Redirect
URIs + Web Origins):

- `http://localhost:4210/*`
- `http://127.0.0.1:4210/*`
- `http://localhost:4210/silent-check-sso.html`
- `http://127.0.0.1:4210/silent-check-sso.html`

`/api` se proxea al backend local en `localhost:3010` (igual que KairAccess).

## Qué hay

- `/dashboard` — entrada
- `/demo` — catálogo de componentes
- `/items` — CRUD de ejemplo **en memoria** (no es un recurso del backend)
- Perfil — popup en el header

## Subir

El remoto es `https://github.com/carloskarass/codyra-template.git`.
