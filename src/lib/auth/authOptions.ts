import CredentialsProvider from "next-auth/providers/credentials";
import { refreshAccessToken } from "./refresh";
import { type AuthOptions } from "next-auth";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "username", type: "text" },
        password: { label: "password", type: "password" },
      },

      async authorize(credentials) {
        const res = await fetch(`${process.env.NEXTAUTH_URL}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(credentials),
        });
        const data = await res.json();
        if (!res.ok) return null;

        if (data.success && data.data) {
          return {
            id: data.data.id,
            username: data.data.username,
            permission: data.data.permission,
            accessToken: data.data.accessToken,
            refreshToken: data.data.refreshToken,
          };
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = user.username;
        token.permission = user.permission;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.accessTokenExpires = Date.now() + 1 * 60 * 1000;
      }

      if (Date.now() < (token.accessTokenExpires ?? 0)) return token;
      return await refreshAccessToken(token);
    },
    async session({ session, token }) {
      session.user.id = token.id as string;
      session.user.username = token.username as string;
      session.user.permission = (token.permission as string) ?? "";

      session.accessToken = token.accessToken as string;
      session.refreshToken = token.refreshToken as string;
      session.accessToken = token.accessToken as string;
      session.refreshToken = token.refreshToken as string;
      return session;
    },
  },

  session: {
    strategy: "jwt",
    maxAge: 4 * 60 * 60,
  },
  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
  },
  pages: {
    signIn: "/login",
    signOut: "/login",
  },
  debug: true,
};
