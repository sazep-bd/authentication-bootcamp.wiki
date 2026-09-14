import dotenv from "dotenv";

dotenv.config();

/**
 * Centralized, typed access to environment configuration.
 * Add new keys here as modules require them, so the rest of the
 * codebase never reads `process.env` directly.
 */
function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function num(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined) return fallback;
  const parsed = Number(raw);
  if (Number.isNaN(parsed)) {
    throw new Error(`Environment variable ${name} must be a number`);
  }
  return parsed;
}

export const config = {
  port: num("PORT", 3000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProd: (process.env.NODE_ENV ?? "development") === "production",

  session: {
    secret: process.env.SESSION_SECRET ?? "dev-only-insecure-secret",
  },

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? "dev-access-secret",
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? "dev-refresh-secret",
    accessTtl: num("JWT_ACCESS_TTL", 900),
    refreshTtl: num("JWT_REFRESH_TTL", 1209600),
  },

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID ?? "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    redirectUri:
      process.env.GOOGLE_REDIRECT_URI ??
      "http://localhost:3000/auth/google/callback",
  },

  facebook: {
    clientId: process.env.FACEBOOK_CLIENT_ID ?? "",
    clientSecret: process.env.FACEBOOK_CLIENT_SECRET ?? "",
    redirectUri:
      process.env.FACEBOOK_REDIRECT_URI ??
      "http://localhost:3000/auth/facebook/callback",
  },

  cognito: {
    region: process.env.COGNITO_REGION ?? "us-east-1",
    userPoolId: process.env.COGNITO_USER_POOL_ID ?? "",
    clientId: process.env.COGNITO_CLIENT_ID ?? "",
    clientSecret: process.env.COGNITO_CLIENT_SECRET ?? "",
    domain: process.env.COGNITO_DOMAIN ?? "",
    redirectUri:
      process.env.COGNITO_REDIRECT_URI ??
      "http://localhost:3000/auth/cognito/callback",
  },
} as const;

export { required, num };
