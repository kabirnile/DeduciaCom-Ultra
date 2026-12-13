export type OAuthProvider = "google" | "github" | "apple";

export interface DirectOAuthConfig {
  googleClientId: string;
  githubClientId: string;
  appleClientId: string;
  appRedirectUrl: string;
}

export function getDirectOAuthConfig(): DirectOAuthConfig {
  return {
    googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || "",
    githubClientId: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID?.trim() || "",
    appleClientId: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID?.trim() || "",
    appRedirectUrl:
      process.env.NEXT_PUBLIC_APP_REDIRECT_URL?.trim() || "https://app.deducia.com",
  };
}

export function isDirectOAuthConfigured(provider: OAuthProvider): boolean {
  const cfg = getDirectOAuthConfig();
  if (provider === "google") return cfg.googleClientId.length > 0;
  if (provider === "github") return cfg.githubClientId.length > 0;
  return cfg.appleClientId.length > 0;
}

export function buildDirectOAuthUrl(
  provider: OAuthProvider,
  pendingPrompt?: string
): string | null {
  const cfg = getDirectOAuthConfig();

  if (!isDirectOAuthConfigured(provider)) {
    return null;
  }

  const redirectBase = cfg.appRedirectUrl.replace(/\/+$/, "");
  const callbackUri = `${redirectBase}/auth/callback`;
  const statePayload = JSON.stringify({
    provider,
    prompt: pendingPrompt?.trim() || "",
    ts: Date.now(),
  });

  if (provider === "google") {
    const params = new URLSearchParams({
      client_id: cfg.googleClientId,
      redirect_uri: callbackUri,
      response_type: "code",
      scope: "openid email profile",
      access_type: "online",
      prompt: "select_account",
      state: statePayload,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  if (provider === "apple") {
    const params = new URLSearchParams({
      client_id: cfg.appleClientId,
      redirect_uri: callbackUri,
      response_type: "code",
      scope: "name email",
      response_mode: "form_post",
      state: statePayload,
    });
    return `https://appleid.apple.com/auth/authorize?${params.toString()}`;
  }

  const params = new URLSearchParams({
    client_id: cfg.githubClientId,
    redirect_uri: callbackUri,
    scope: "read:user user:email",
    state: statePayload,
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}
