import { JWT } from "next-auth/jwt";
import { permission } from "process";
export async function refreshAccessToken(token: JWT) {
  try {
    const res = await fetch(`${process.env.NEXTAUTH_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: token.refreshToken }),
    });
    const data = await res.json();

    if (!data?.success || !data?.data?.accessToken) {
      throw new Error("Invalid refresh response");
    }
    return {
      ...token,
      permission: data.data.user?.permission ?? token.permission,
      accessToken: data.data.accessToken,
      refreshToken: data.data.refreshToken ?? token.refreshToken,
      accessTokenExpires: Date.now() + 4 * 60 * 60 * 1000,
    };
  } catch {
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}
