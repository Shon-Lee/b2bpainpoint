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
    maxAge: 60 * 60,
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      issuer: "https://accounts.google.com",
      wellKnown: undefined,
      authorization: {
        url: "https://accounts.google.com/o/oauth2/v2/auth",
        params: {
          scope: "openid email profile",
          prompt: "select_account",
          access_type: "offline",
          response_type: "code",
        },
      },
      token: {
        url: "https://oauth2.googleapis.com/token",
      },
      userinfo: {
        url: "https://openidconnect.googleapis.com/v1/userinfo",
      },
      jwks_endpoint: "https://www.googleapis.com/oauth2/v3/certs",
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
    async signIn({ account }) {
      if (account?.provider === "google" || account?.provider === "email") {
        return true;
      }
      return true;
    },

    async jwt({ token, user, account }) {
      if (account && user) {
        if (account.provider === "google" || account.provider === "email") {
          try {
            const client = await clientPromise;
            const db = client.db("saasland");
            const dbUser = await db.collection("users").findOne({ email: user.email });
            if (dbUser) {
              const role = dbUser.role || "user";
              await db.collection("users").updateOne(
                { _id: dbUser._id },
                {
                  $set: {
                    lastLogin: new Date(),
                    role,
                    updatedAt: new Date(),
                  },
                }
              );
              token.id = dbUser._id.toString();
              token.role = role;
            } else {
              token.id = (user as any).id ?? token.id;
              token.role = (user as any).role ?? "user";
            }
          } catch (e) {
            console.error("Error syncing OAuth user with database:", e);
          }
        } else {
          token.id = (user as any).id;
          token.role = (user as any).role || "user";
        }
      }
      if (!(token as any).id && (token as any).sub) {
        (token as any).id = (token as any).sub;
      }
      if (!(token as any).role) {
        (token as any).role = "user";
      }
      return token;
    },

    async session({ session, token }) {
      if (!token || !(token as any).id) {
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
