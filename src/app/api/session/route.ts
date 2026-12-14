import { NextResponse } from "next/server";
import { getOAuthAvailability } from "@/lib/auth";
import { getActiveSession } from "@/lib/server-session";

export async function GET() {
  const oauth = getOAuthAvailability();
  const user = await getActiveSession();

  return NextResponse.json({
    authenticated: Boolean(user),
    oauthConfigured: {
      google: oauth.google,
      github: oauth.github,
    },
    demoAvailable: !oauth.anyConfigured || process.env.ALLOW_DEMO_AUTH === "true",
    user,
  });
}
