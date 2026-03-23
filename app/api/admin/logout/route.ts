import { NextResponse } from "next/server"
import { clearAdminSessionCookieOptions } from "@/lib/admin-auth"

export const runtime = "nodejs"

export async function POST() {
  const cookie = clearAdminSessionCookieOptions()
  const res = NextResponse.json({ ok: true })
  res.cookies.set(cookie.name, cookie.value, cookie.options)
  return res
}
