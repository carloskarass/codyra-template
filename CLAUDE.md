# Codyra Template — despliegue

Demo-App. Default local (`mockAuth`, sin Keycloak). Este repo no modifica
KairAccessFrontEnd. Restaurar IdP: `npm run start:kairaccess`.

## Auth

- Default (`npm start`): `mockAuth: true`; el guard entra sesión local y no
  redirige a Keycloak.
- Restaurar KairAccess: `npm run start:kairaccess` → `environment.hosted.ts`
  (`https://keycloak.codyra.com.mx`, realm `kairaccess`, client `kairaccess-spa`).
- Keycloak Authorization Code + PKCE cuando mockAuth es false. Tokens solo en memoria.
- Local `:8080`: `npm run start:local`.
- `authGuard` restaura sesión con silent check-sso o completa el callback.
- El interceptor pone `Authorization: Bearer` en llamadas a `environment.apiUrl`.
- SuperAdmin es el único rol que envía `X-Community-Id`.

## Docker / CI

- Imagen: nginx sirviendo `dist/CodyraTemplate/browser`.
- El job de imagen es `workflow_dispatch` (no publica a GHCR en cada push).
- `kairos-ui` se compila desde `projects/kairos-ui`.

## No hacer

- No guardar tokens en `localStorage`.
- No duplicar listas de roles: usa `READ_ACCESS` / `CREATE_ACCESS`.
