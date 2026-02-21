import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./db";
import { compare } from "bcryptjs"; // npm install bcryptjs @types/bcryptjs

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      role: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
  }
}

// For Day-1 we use credentials (email + password). Expand with OAuth later.
export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "CONSUMER";
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user && token) {
        (session.user as { id?: string }).id = token.id ?? "";
        (session.user as { role?: string }).role = token.role ?? "CONSUMER";
      }
      return session;
    },
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        if (!prisma) return null;
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });
        if (!user) return null;
        // For seed users we use plain "password" for dev; in prod use hashed
        const hash = (user as { passwordHash?: string | null }).passwordHash;
        const ok =
          process.env.NODE_ENV === "development" && credentials.password === "password" && !hash
            ? true
            : hash
              ? await compare(credentials.password, hash)
              : false;
        if (!ok) return null;
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
};
