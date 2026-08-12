import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe NextAuth config: no Credentials provider (needs Prisma/bcrypt,
 * Node-only) so this can be imported from middleware, which runs on the
 * Edge runtime. The full config with providers lives in `auth.ts`.
 */
export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role?: string }).role ?? "STUDENT";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
