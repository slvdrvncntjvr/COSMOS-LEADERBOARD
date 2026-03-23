import "server-only"

import { createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from "crypto"

export const ADMIN_SESSION_COOKIE = "gdg_admin_session"

const SESSION_TTL_SECONDS = 60 * 60 * 8
const HASH_ALGO = "pbkdf2_sha256"

function base64UrlEncode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url")
}

function base64UrlDecode(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8")
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url")
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret || secret.length < 32) {
    throw new Error("Missing or weak ADMIN_SESSION_SECRET. Use at least 32 characters.")
  }
  return secret
}

export function createAdminSessionToken(): string {
  const secret = getSessionSecret()
  const payload = base64UrlEncode(JSON.stringify({
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    nonce: randomBytes(16).toString("hex"),
  }))
  const signature = sign(payload, secret)
  return `${payload}.${signature}`
}

export function verifyAdminSessionToken(token?: string | null): boolean {
  if (!token || !token.includes(".")) return false

  const [payload, signature] = token.split(".")
  if (!payload || !signature) return false

  try {
    const expected = sign(payload, getSessionSecret())
    const signatureBuf = Buffer.from(signature)
    const expectedBuf = Buffer.from(expected)

    if (signatureBuf.length !== expectedBuf.length) return false
    if (!timingSafeEqual(signatureBuf, expectedBuf)) return false

    const decoded = JSON.parse(base64UrlDecode(payload)) as { exp?: number }
    return typeof decoded.exp === "number" && decoded.exp > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}

function getAdminPasswordHash(): string {
  const hash = process.env.ADMIN_PASSWORD_HASH
  if (!hash) {
    throw new Error("Missing ADMIN_PASSWORD_HASH environment variable.")
  }
  return hash.trim().replace(/^['\"]|['\"]$/g, "")
}

export function verifyAdminPassword(password: string): boolean {
  const hash = getAdminPasswordHash()
  const parts = hash.includes(":") ? hash.split(":") : hash.split("$")
  const [algo, iterationsRaw, saltHex, expectedHex] = parts

  if (algo !== HASH_ALGO || !iterationsRaw || !saltHex || !expectedHex) {
    throw new Error("Invalid ADMIN_PASSWORD_HASH format. Use npm run auth:hash to generate a valid value.")
  }

  const iterations = Number(iterationsRaw)
  if (!Number.isInteger(iterations) || iterations < 10000) {
    throw new Error("Invalid ADMIN_PASSWORD_HASH iteration count.")
  }

  const derived = pbkdf2Sync(password, Buffer.from(saltHex, "hex"), iterations, 32, "sha256")
  const expected = Buffer.from(expectedHex, "hex")

  if (derived.length !== expected.length) return false
  return timingSafeEqual(derived, expected)
}

export function clearAdminSessionCookieOptions() {
  return {
    name: ADMIN_SESSION_COOKIE,
    value: "",
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    },
  }
}

export function createAdminSessionCookieOptions(token: string) {
  return {
    name: ADMIN_SESSION_COOKIE,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    },
  }
}
