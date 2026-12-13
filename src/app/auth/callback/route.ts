import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const prompt = requestUrl.searchParams.get("prompt");

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      await supabase.auth.exchangeCodeForSession(code);
    }
  }

  const targetBase =
    process.env.NEXT_PUBLIC_APP_REDIRECT_URL?.trim() || "https://app.deducia.com";
  const redirectTarget = new URL(targetBase);

  if (prompt && prompt.trim().length > 0) {
    redirectTarget.searchParams.set("prompt", prompt.trim());
  }

  return NextResponse.redirect(redirectTarget.toString());
}
