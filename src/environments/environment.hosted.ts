const appOrigin =
  typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'http://127.0.0.1:4210';

// KairAccess restore config. Use with `npm run start:kairaccess`.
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
