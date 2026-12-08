import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL,
  realm: import.meta.env.VITE_KEYCLOAK_REALM,
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID
});

let initialization: Promise<boolean> | undefined;
export const initializeAuth = (): Promise<boolean> => {
  initialization ??= keycloak.init({ onLoad: "check-sso", pkceMethod: "S256", checkLoginIframe: false });
  return initialization;
};
export const login = async (): Promise<void> => { await keycloak.login(); };
export const logout = async (): Promise<void> => { await keycloak.logout({ redirectUri: window.location.origin }); };
export const getToken = async (): Promise<string> => {
  if (!keycloak.authenticated) throw new Error("Please sign in first");
  await keycloak.updateToken(30);
  if (!keycloak.token) throw new Error("No access token available");
  return keycloak.token;
};
export const getUser = () => keycloak.tokenParsed;
export const getRoles = (): string[] => {
  const realmRoles = keycloak.tokenParsed?.realm_access?.roles ?? [];
  return Array.isArray(realmRoles) ? realmRoles : [];
};
