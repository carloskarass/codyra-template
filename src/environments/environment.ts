// Default development: same Keycloak as the live KairAccess frontend
// (https://kairaccess.codyra.com.mx). Local Keycloak on :8080 is
// `environment.local.ts` via `npm run start:local`.
const appOrigin =
  typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'http://127.0.0.1:4210';

export const environment = {
  production: false,
  mockAuth: false,
  apiUrl: '/api',
  appName: 'Demo-App',
  keycloak: {
    url: 'https://keycloak.codyra.com.mx',
    realm: 'kairaccess',
    clientId: 'kairaccess-spa',
    redirectUri: appOrigin,
    silentCheckSsoRedirectUri: `${appOrigin}/silent-check-sso.html`,
  },
};
