const appOrigin =
  typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'http://127.0.0.1:4210';

export const environment = {
  production: true,
  mockAuth: false,
  apiUrl: 'https://kairaccess-api.codyra.com.mx',
  appName: 'Demo-App',
  keycloak: {
    url: 'https://keycloak.codyra.com.mx',
    realm: 'kairaccess',
    clientId: 'kairaccess-spa',
    redirectUri: appOrigin,
    silentCheckSsoRedirectUri: `${appOrigin}/silent-check-sso.html`,
  },
};
