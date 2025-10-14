// filepath: /pages/api/auth/[...nextauth].ts
import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import EmailProvider from "next-auth/providers/email";
import { compare } from "bcryptjs";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import { clientPromise } from "@/lib/mongodb";

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise),
  session: {
    strategy: "jwt",
    // Choose a sane window; adjust to taste (e.g., 1h)
    maxAge: 60 * 60,
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      // Force account chooser to avoid silent SSO "auto-login"
      authorization: { params: { prompt: "select_account" } },
    }),
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT),
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
        secure: process.env.EMAIL_SERVER_SECURE === "true",
      },
      from: process.env.EMAIL_FROM,
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        try {
          const client = await clientPromise;
          const db = client.db("saasland");
          const user = await db.collection("users").findOne<{
            _id: any;
            email: string;
            name?: string;
            passwordHash?: string;
            role?: string | null;
          }>({ email: credentials.email });

          if (!user) return null;

          if (user.passwordHash) {
            const ok = await compare(credentials.password, user.passwordHash);
            if (!ok) return null;
          } else {
            return null;
          }

          return {
            id: user._id.toString(),
            name: user.name ?? "",
            email: user.email,
            role: user.role ?? "user",
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      // Gate OAuth sign-in to existing users ONLY
      if (account?.provider === "google" || account?.provider === "email") {
        try {
          const client = await clientPromise;
          const db = client.db("saasland");
          const dbUser = await db.collection("users").findOne({ email: user.email });
          if (!dbUser) {
            console.log("Sign-in blocked: user not found:", user.email);
            return false; // block unknown OAuth users
          }
          return true;
        } catch (error) {
          console.error("Error checking user during sign-in:", error);
          return false;
        }
      }
      return true;
    },

    async jwt({ token, user, account }) {
      // Initial sign-in
      if (account && user) {
        if (account.provider === "google" || account.provider === "email") {
          try {
            const client = await clientPromise;
            const db = client.db("saasland");
            const dbUser = await db.collection("users").findOne({ email: user.email });
            if (dbUser) {
              await db.collection("users").updateOne(
                { _id: dbUser._id },
                { $set: { lastLogin: new Date() } }
              );
              token.id = dbUser._id.toString();
              token.role = dbUser.role || "user";
            } else {
              // signIn already blocks; don't return null here
              token.blocked = true;
            }
          } catch (e) {
            console.error("Error syncing OAuth user with database:", e);
          }
        } else {
          // Credentials flow
          token.id = (user as any).id;
          token.role = (user as any).role || "user";
        }
      }
      return token;
    },

    // Single session callback (do NOT duplicate)
    async session({ session, token }) {
      if (!token || !(token as any).id) {
        // Invalidate server session when not signed in
        return null;
      }
      if (session.user) {
        (session.user as any).id = (token as any).id as string;
        (session.user as any).role = (token as any).role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/auth/error",
    verifyRequest: "/auth/verify-request",
  },
  debug: process.env.NODE_ENV === "development",
};

export default NextAuth(authOptions);
