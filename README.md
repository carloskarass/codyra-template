# Demo-App (codyra-template)

Starter Angular 20 de Codyra. Por defecto entra en **local** (mockAuth, sin
Keycloak). La config de KairAccess queda en `environment.hosted.ts`.

## Arranque

```bash
cd Codyra-Template
npm ci
npm start
```

Queda en **http://localhost:4210**. Entra directo, sin login de Keycloak.

Para volver al IdP de KairAccess:

```bash
npm run start:kairaccess
```

Usa `environment.hosted.ts` (`https://keycloak.codyra.com.mx`, realm
`kairaccess`, client `kairaccess-spa`). El client `kairaccess-spa` tiene que
permitir estos orígenes (Valid Redirect URIs + Web Origins) o el login falla:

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
