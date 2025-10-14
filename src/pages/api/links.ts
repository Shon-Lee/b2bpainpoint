import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth/[...nextauth]";
import { clientPromise } from "@/lib/mongodb";
import type { ObjectId } from "mongodb";

type LinkDocument = {
  _id: ObjectId;
  title?: string;
  description?: string;
  status?: string;
  createdAt?: Date;
  tags?: string[];
  youtube?: {
    url?: string;
    videoId?: string;
    playlistId?: string;
    title?: string;
  };
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const session = await getServerSession(req, res, authOptions);

  if (!session?.user) {
    return res.status(401).json({ success: false, error: "Authentication required" });
  }

  const role = (session.user as any)?.role;
  const isPremium =
    role === "premium1" || role === "premium2" || role === "admin";

  if (!isPremium) {
    return res.status(403).json({ success: false, error: "Premium subscription required" });
  }

  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "saasland");
    const collection = db.collection<LinkDocument>("link");

    const links = await collection
      .find({ status: { $ne: "archived" } })
      .sort({ createdAt: -1 })
      .limit(12)
      .toArray();

    const data = await Promise.all(
      links.map(async (doc) => {
        const baseTitle = doc.title ?? doc.youtube?.title ?? doc.description ?? "";
        const youtubeUrl = doc.youtube?.url;

        let resolvedTitle = baseTitle.trim();
        if (!resolvedTitle && youtubeUrl) {
          const fetchedTitle = await fetchYoutubeTitle(youtubeUrl);
          if (fetchedTitle) {
            resolvedTitle = fetchedTitle;
          }
        }

        return {
          id: doc._id.toString(),
          title: resolvedTitle || "Untitled resource",
          description: doc.description ?? "",
          youtube: doc.youtube ?? null,
          tags: doc.tags ?? [],
          createdAt: doc.createdAt?.toISOString() ?? null,
        };
      })
    );

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Error fetching links:", error);
    return res.status(500).json({ success: false, error: "Failed to load links" });
  }
}

async function fetchYoutubeTitle(url: string): Promise<string | null> {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
    const response = await fetch(oembedUrl, { method: "GET" });
    if (!response.ok) {
      return null;
    }
    const json = (await response.json()) as { title?: string };
    return (json.title ?? "").trim() || null;
  } catch {
    return null;
  }
}
