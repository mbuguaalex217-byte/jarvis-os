import type { NextAuthConfig } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "USER" | "ADMIN";
      name?: string | null;
      email?: string | null;
    };
  }
  interface User {
    role?: "USER" | "ADMIN";
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: "USER" | "ADMIN";
  }
}

/**
 * Edge-safe half of the auth setup.
 *
 * This file must never import Prisma, the pg driver, or bcrypt. `middleware.ts`
 * runs on the Edge runtime, and anything imported here is bundled into it —
 * pulling the database client in previously pushed the middleware bundle to
 * 1.05 MB against Vercel's 1 MB Edge Function limit and blocked deployment.
 *
 * Session/JWT callbacks live here because middleware needs to read the role
 * off the token. The Credentials provider (which does need bcrypt and the
 * database) is added in `lib/auth.ts`, which only ever runs in Node.
 */
export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [], // populated in lib/auth.ts — kept empty here to stay edge-safe
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role ?? "USER";
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
};
