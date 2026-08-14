const appOrigin =
  typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'http://127.0.0.1:4210';

// Keycloak running on this machine (same as KairAccess `ng serve` default).
export const environment = {
  production: false,
  mockAuth: false,
  apiUrl: '/api',
  appName: 'Demo-App',
  keycloak: {
    url: 'http://127.0.0.1:8080',
    realm: 'kairaccess',
    clientId: 'kairaccess-spa',
    redirectUri: appOrigin,
    silentCheckSsoRedirectUri: `${appOrigin}/silent-check-sso.html`,
  },
};
