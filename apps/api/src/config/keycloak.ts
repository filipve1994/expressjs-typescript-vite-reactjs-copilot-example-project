import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";
import { env } from "@/config/env.js";

const jwks = createRemoteJWKSet(new URL(`${env.KEYCLOAK_ISSUER}/protocol/openid-connect/certs`));

const stringClaim = (payload: JWTPayload, name: string): string | undefined => {
  const value = payload[name];
  return typeof value === "string" && value.length > 0 ? value : undefined;
};

const stringArrayClaim = (value: unknown): string[] =>
  typeof value === "object" && value !== null && "roles" in value && Array.isArray(value.roles)
    ? value.roles.filter((role): role is string => typeof role === "string")
    : [];

export const verifyKeycloakToken = async (token: string) => {
  const { payload } = await jwtVerify(token, jwks, {
    issuer: env.KEYCLOAK_ISSUER,
    audience: env.KEYCLOAK_AUDIENCE,
    clockTolerance: env.JWT_CLOCK_SKEW_SECONDS
  });

  const id = stringClaim(payload, "sub");
  if (!id) throw new Error("Missing sub claim");

  const realmRoles = stringArrayClaim(payload.realm_access);
  const resourceAccess = payload.resource_access;
  const clientRoles: string[] = [];

  if (typeof resourceAccess === "object" && resourceAccess !== null) {
    for (const access of Object.values(resourceAccess)) {
      clientRoles.push(...stringArrayClaim(access));
    }
  }

  return {
    id,
    username: stringClaim(payload, "preferred_username"),
    email: stringClaim(payload, "email"),
    realmRoles,
    clientRoles,
    roles: [...new Set([...realmRoles, ...clientRoles])]
  };
};
