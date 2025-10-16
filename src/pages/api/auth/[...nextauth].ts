// filepath: /pages/api/auth/[...nextauth].ts
import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import EmailProvider from "next-auth/providers/email";
import { compare } from "bcryptjs";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import { clientPromise } from "@/lib/mongodb";
import type { LoggerInstance } from "next-auth/utils/logger";

const SENSITIVE_KEYS = new Set([
  "access_token",
  "refresh_token",
  "id_token",
  "token",
  "accessToken",
  "refreshToken",
  "secret",
  "sessionToken",
]);

function redact(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map((entry) => redact(entry));
  if (typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(key)) {
        result[key] = "***redacted***";
        continue;
      }
      result[key] = typeof val === "object" ? redact(val) : val;
    }
    return result;
  }
  return value;
}

function toPlainError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }
  return error;
}

function serializeMetadata(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map((item) => serializeMetadata(item));
  if (value instanceof Error) {
    return toPlainError(value);
  }
  if (typeof value === "object") {
    const serialized: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      serialized[key] = serializeMetadata(val);
    }
    return serialized;
  }
  return value;
}

async function recordAuthEvent(event: string, payload: Record<string, unknown>) {
  try {
    const client = await clientPromise;
    await client.db("saasland").collection("authLogs").insertOne({
      event,
      payload,
      createdAt: new Date(),
    });
  } catch (loggingError) {
    console.error("Failed to record auth event", loggingError);
  }
}

const logger: LoggerInstance = {
  error(code, metadata) {
    console.error(code, metadata);
    void recordAuthEvent("logger.error", {
      code,
      metadata: serializeMetadata(redact(metadata)),
    });
  },
  warn(code) {
    console.warn(code);
    if (process.env.NODE_ENV === "development") {
      void recordAuthEvent("logger.warn", {
        code,
      });
    }
  },
  debug(code, metadata) {
    if (process.env.NODE_ENV === "development") {
      console.debug(code, metadata);
    }
  },
};

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise),
  logger,
  session: {
    strategy: "jwt",
    // Choose a sane window; adjust to taste (e.g., 1h)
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
    async signIn({ account, profile, user }) {
      if (account?.provider === "google") {
        void recordAuthEvent("callbacks.signIn", {
          provider: account.provider,
          providerAccountId: account.providerAccountId,
          email: user?.email ?? (profile as any)?.email ?? null,
          isNewUser: (user as any)?.id ? !(user as any)?.emailVerified : null,
        });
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
            if (account.provider === "google") {
              void recordAuthEvent("callbacks.jwt.before-sync", {
                provider: account.provider,
                providerAccountId: account.providerAccountId,
                foundDbUser: Boolean(dbUser),
                userId: (user as any)?.id ?? null,
                tokenSub: token.sub ?? null,
                tokenIdBefore: (token as any)?.id ?? null,
              });
            }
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
            if (account.provider === "google") {
              void recordAuthEvent("callbacks.jwt.after-sync", {
                provider: account.provider,
                providerAccountId: account.providerAccountId,
                tokenId: (token as any)?.id ?? null,
                role: (token as any)?.role ?? null,
              });
            }
          } catch (e) {
            console.error("Error syncing OAuth user with database:", e);
            void recordAuthEvent("callbacks.jwt.error", {
              provider: account.provider,
              providerAccountId: account.providerAccountId,
              error: toPlainError(e),
            });
          }
        } else {
          // Credentials flow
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
      if ((token as any).id && !(token as any)._sessionLogged) {
        (token as any)._sessionLogged = true;
        void recordAuthEvent("callbacks.jwt.persisted", {
          tokenId: (token as any).id,
          email: (token as any).email ?? null,
          role: (token as any).role ?? null,
        });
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
        void recordAuthEvent("callbacks.session", {
          email: session.user.email ?? null,
          tokenId: (token as any).id ?? null,
          role: (token as any).role ?? null,
        });
      }
      return session;
    },
  },
  events: {
    async signIn(message) {
      if (process.env.NODE_ENV === "development") {
        await recordAuthEvent("events.signIn", redact(message) as Record<string, unknown>);
      }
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
