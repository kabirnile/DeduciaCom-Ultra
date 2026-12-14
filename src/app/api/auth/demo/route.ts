import { NextResponse } from "next/server";
import { getOAuthAvailability } from "@/lib/auth";
import {
  DEMO_COOKIE_NAME,
  ensureDemoUser,
  signDemoToken,
} from "@/lib/server-session";

export async function POST() {
  const oauth = getOAuthAvailability();
  if (oauth.anyConfigured && process.env.ALLOW_DEMO_AUTH !== "true") {
    return NextResponse.json(
      { error: "Demo mode is disabled when OAuth providers are configured." },
      { status: 403 }
    );
  }

  const user = await ensureDemoUser();
  const token = signDemoToken(user.id);

  const response = NextResponse.json({ ok: true, user });
  response.cookies.set(DEMO_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(DEMO_COOKIE_NAME);
  return response;
}
