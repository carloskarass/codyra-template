// Default development: local Demo-App (no Keycloak).
// Restore KairAccess IdP with `npm run start:kairaccess` (environment.hosted.ts).
const appOrigin =
  typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'http://127.0.0.1:4210';

export const environment = {
  production: false,
  mockAuth: true,
  apiUrl: '/api',
  appName: 'Demo-App',
  keycloak: {
    url: 'http://127.0.0.1:8080',
    realm: 'codyra',
    clientId: 'codyra-spa',
    redirectUri: appOrigin,
    silentCheckSsoRedirectUri: `${appOrigin}/silent-check-sso.html`,
  },
};
