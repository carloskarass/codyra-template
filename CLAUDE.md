# Codyra Template — despliegue

Demo-App. Auth e identidad son las de KairAccess; este repo no modifica
KairAccessFrontEnd.

## Auth

- Keycloak Authorization Code + PKCE. Tokens solo en memoria.
- Realm `kairaccess`, client `kairaccess-spa`.
- Local: `http://127.0.0.1:8080`. Hosted: `https://keycloak.codyra.com.mx`.
- `authGuard` restaura sesión con silent check-sso o completa el callback.
- El interceptor pone `Authorization: Bearer` en llamadas a `environment.apiUrl`.
- SuperAdmin es el único rol que envía `X-Community-Id`.

## Docker / CI

- Imagen: nginx sirviendo `dist/CodyraTemplate/browser`.
- El job de imagen es `workflow_dispatch` (no publica a GHCR en cada push).
- `kairos-ui` se compila desde `projects/kairos-ui`.

## No hacer

- No cambiar KairAccessFrontEnd desde este repo.
- No guardar tokens en `localStorage`.
- No duplicar listas de roles: usa `READ_ACCESS` / `CREATE_ACCESS`.
