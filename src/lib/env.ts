export function getAppUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function getSessionSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32)) {
    throw new Error(
      "SESSION_SECRET must be set to a random string of at least 32 characters in production."
    );
  }
  return new TextEncoder().encode(
    secret || "dev-only-insecure-session-secret-change-in-production-32b"
  );
}

export function getIpHashSalt(): string {
  const salt = process.env.IP_HASH_SALT;
  if (process.env.NODE_ENV === "production" && (!salt || salt.length < 16)) {
    throw new Error(
      "IP_HASH_SALT must be set to a random string of at least 16 characters in production."
    );
  }
  return salt || "bitelevate-dev-ip-salt";
}
