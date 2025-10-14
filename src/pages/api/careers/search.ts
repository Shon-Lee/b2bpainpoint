// src/pages/api/careers/search.ts
import connectDB from "../../../lib/mongodb";
import Career from "../../../lib/models/Career";

const MAX_QUERY_LENGTH = 64;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    await connectDB();

    const {
      q = "",
      category = "",
      page = "1",
      limit = "200", // Increase default limit to 200
    } = req.query;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 200, 1), 200);
    const skip = (pageNum - 1) * limitNum;

    let searchQuery: any = {};

    const rawQuery = typeof q === "string" ? q.trim() : "";
    const safeQuery = escapeRegExp(rawQuery.slice(0, MAX_QUERY_LENGTH));

    if (safeQuery) {
      const searchRegex = new RegExp(`\\b${safeQuery}`, "i");

      searchQuery = {
        $or: [
          { careerTitle: { $regex: searchRegex } },
          { "Career Overview.most_common_unique_names.primary": { $regex: searchRegex } },
          { "Career Overview.tags_job_title_variations": { $regex: searchRegex } },
        ],
      };
    }

    const rawCategory = typeof category === "string" ? category.trim() : "";
    const safeCategory = escapeRegExp(rawCategory.slice(0, MAX_QUERY_LENGTH));

    if (safeCategory) {
      searchQuery.category = { $regex: safeCategory, $options: "i" };
    }

    const careers = await Career.find(searchQuery)
      .select('careerTitle category slug "Career Overview" popularity')
      .sort({ popularity: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Career.countDocuments(searchQuery);
    const categories = await Career.distinct("category");

    res.status(200).json({
      success: true,
      data: {
        careers,
        pagination: {
          current: pageNum,
          pages: Math.ceil(total / limitNum),
          total,
          limit: limitNum,
        },
        filters: {
          categories: categories.sort(),
        },
      },
    });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
}
