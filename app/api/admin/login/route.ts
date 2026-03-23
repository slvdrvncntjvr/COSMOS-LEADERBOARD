import { NextResponse } from "next/server"
import {
  createAdminSessionCookieOptions,
  createAdminSessionToken,
  verifyAdminPassword,
} from "@/lib/admin-auth"

export const runtime = "nodejs"

export async function POST(req: Request) {
  try {
    const { password } = (await req.json()) as { password?: string }

    if (!password || typeof password !== "string") {
      return NextResponse.json({ error: "Password is required" }, { status: 400 })
    }

    if (!verifyAdminPassword(password)) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const token = createAdminSessionToken()
    const cookie = createAdminSessionCookieOptions(token)
    const res = NextResponse.json({ ok: true })
    res.cookies.set(cookie.name, cookie.value, cookie.options)
    return res
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server auth is not configured correctly"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
