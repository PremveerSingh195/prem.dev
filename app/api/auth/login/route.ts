import { NextResponse } from "next/server";
import {
  createSessionToken,
  isAuthConfigured,
  SESSION_COOKIE_NAME,
  verifyLoginCredentials,
} from "@/lib/auth";

export async function POST(req: Request) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: "Admin auth env vars (ADMIN_USERNAME, ADMIN_PASSWORD, AUTH_SECRET) are not configured." },
      { status: 503 },
    );
  }

  try {
    const body = (await req.json()) as { username?: string; password?: string };
    const username = body.username ?? "";
    const password = body.password ?? "";

    if (!verifyLoginCredentials(username, password)) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 },
      );
    }

    const token = createSessionToken(username.trim());
    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
