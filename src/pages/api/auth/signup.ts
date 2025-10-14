import type { NextApiRequest, NextApiResponse } from "next";
import { createUser, findUserByEmail } from "@/lib/users";
import { rateLimit } from "@/lib/rate-limit";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const ipAddress = req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "unknown";
    const { name, email, password } = req.body ?? {};

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // Basic password policy: at least 8 chars incl. letter & number
    const passwordPolicy = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
    if (!passwordPolicy.test(password)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long and include both letters and numbers.",
      });
    }

    const rateLimitKey = `signup:${ipAddress}`;
    const rateLimited = await rateLimit(rateLimitKey, 5, 60 * 60);
    if (rateLimited) {
      return res.status(429).json({ message: "Too many sign-up attempts. Please try again later." });
    }

    const emailRateLimited = await rateLimit(`signup-email:${normalizedEmail}`, 5, 60 * 60);
    if (emailRateLimited) {
      return res.status(429).json({ message: "Too many sign-up attempts. Please try again later." });
    }

    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    const user = await createUser(name, normalizedEmail, password);

    const { password: _password, ...userWithoutPassword } = user;
    res.status(201).json({ message: "User created successfully", user: userWithoutPassword });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: error.message || "Something went wrong" });
  }
}
