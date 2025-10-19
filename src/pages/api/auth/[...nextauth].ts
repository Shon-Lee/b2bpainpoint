import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import EmailProvider from "next-auth/providers/email";
import { compare } from "bcryptjs";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import { ObjectId } from "mongodb";
import { clientPromise } from "@/lib/mongodb";

const dbName = process.env.MONGODB_DB || "saasland";

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise, { databaseName: dbName }),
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
      // Allow linking Google OAuth to existing email/password accounts managed outside NextAuth.
      allowDangerousEmailAccountLinking: true,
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
        if (!credentials?.email || !credentials?.password) {
          console.warn("[nextauth][credentials] Missing email or password");
          return null;
        }

        try {
          const client = await clientPromise;
          const db = client.db(dbName);
          const normalizedEmail = credentials.email.trim().toLowerCase();
          const user = await db.collection("users").findOne<{
            _id: any;
            email: string;
            name?: string;
            passwordHash?: string;
            password?: string;
            role?: string | null;
          }>({ email: normalizedEmail });

          if (!user) {
            console.warn("[nextauth][credentials] User not found", { normalizedEmail });
            return null;
          }

          const hashedPassword = user.passwordHash ?? user.password;
          if (!hashedPassword) {
            console.warn("[nextauth][credentials] Missing password hash", { normalizedEmail });
            return null;
          }

          const ok = await compare(credentials.password, hashedPassword);
          if (!ok) {
            console.warn("[nextauth][credentials] Invalid password", { normalizedEmail });
            return null;
          }

          return {
            id: user._id.toString(),
            name: user.name ?? "",
            email: user.email,
            role: user.role ?? "user",
          };
        } catch (error) {
          console.error("[nextauth][credentials] Auth error", error);
          return null;
        }
      },
    }),
  ],
  logger: {
    error(code, ...metadata) {
      console.error("[nextauth][logger.error]", code, metadata);
    },
    warn(code, ...metadata) {
      console.warn("[nextauth][logger.warn]", code, metadata);
    },
    debug(code, ...metadata) {
      if (process.env.NODE_ENV !== "production") {
        console.debug("[nextauth][logger.debug]", code, metadata);
      }
    },
  },
  callbacks: {
    async signIn({ account }) {
      if (account?.provider === "google" || account?.provider === "email") {
        return true;
      }
      return true;
    },

    async jwt({ token, user, account, trigger, session }) {
      if (trigger === "update" && session?.user?.role) {
        token.role = session.user.role;
      }
      if (account && user) {
        if (account.provider === "google" || account.provider === "email") {
          try {
            const client = await clientPromise;
            const db = client.db(dbName);
            const normalizedEmail = user.email?.trim().toLowerCase();
            const dbUser = normalizedEmail
              ? await db.collection("users").findOne({ email: normalizedEmail })
              : null;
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
              console.warn("[nextauth][jwt] No matching DB user for OAuth account", {
                normalizedEmail,
                tokenSub: token.sub,
              });
              token.id = (user as any).id ?? token.id;
              token.role = (user as any).role ?? "user";
            }
          } catch (e) {
            console.error("[nextauth][jwt] Error syncing OAuth user", e);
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

      const tokenId = (token as any).id as string | undefined;
      const tokenRole = (token as any).role as string | undefined;
      let roleFromDb: string | undefined;

      try {
        const client = await clientPromise;
        const db = client.db(dbName);

        if (tokenId && ObjectId.isValid(tokenId)) {
          const dbUser = await db
            .collection("users")
            .findOne<{ role?: string; email?: string }>(
              { _id: new ObjectId(tokenId) },
              { projection: { role: 1, email: 1 } }
            );

          roleFromDb = typeof dbUser?.role === "string" ? dbUser.role : undefined;

          if (session.user && !session.user.email && dbUser?.email) {
            session.user.email = dbUser.email;
          }
        } else if (session.user?.email) {
          const normalizedEmail = session.user.email.trim().toLowerCase();
          const dbUser = await db
            .collection("users")
            .findOne<{ role?: string; _id?: ObjectId }>(
              { email: normalizedEmail },
              { projection: { role: 1, _id: 1 } }
            );

          roleFromDb = typeof dbUser?.role === "string" ? dbUser.role : undefined;
          if (dbUser?._id) {
            (token as any).id = dbUser._id.toString();
          }
        }
      } catch (error) {
        console.error("[nextauth][session] Failed to refresh role from DB", error);
      }

      const allowedRoles = new Set(["free", "premium1", "premium2", "admin"]);
      const effectiveRole =
        roleFromDb && allowedRoles.has(roleFromDb)
          ? roleFromDb
          : allowedRoles.has(tokenRole || "")
          ? (tokenRole as string)
          : "user";

      if (session.user) {
        (session.user as any).id = (token as any).id as string;
        (session.user as any).role = effectiveRole;
      }

      (token as any).role = effectiveRole;

      return session;
    },
  },
  events: {
    async signIn(message) {
      console.info("[nextauth][events.signIn]", {
        user: message.user?.email ?? message.user?.id ?? null,
        account: message.account?.provider ?? null,
        isNewUser: message.isNewUser ?? null,
      });
    },
    async signOut(message) {
      console.info("[nextauth][events.signOut]", {
        tokenId: (message.token as any)?.id ?? null,
        sessionToken: (message.session as any)?.sessionToken ?? null,
      });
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
