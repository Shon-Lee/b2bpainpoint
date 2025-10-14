import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePremiumGuard } from "@/hooks/use-premium-guard";

type UsefulLink = {
  id: string;
  title: string;
  description: string;
  youtube: {
    url?: string;
    videoId?: string;
    playlistId?: string;
    title?: string;
  } | null;
  tags: string[];
  createdAt: string | null;
};

export default function ProfilePage() {
  const { status } = useSession();
  const { isPremium, isLoading: guardLoading } = usePremiumGuard("Curated workspace");
  const [usefulLinks, setUsefulLinks] = useState<UsefulLink[]>([]);
  const [linksLoading, setLinksLoading] = useState(false);
  const [linksError, setLinksError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "authenticated" || guardLoading || !isPremium) {
      return;
    }

    let cancelled = false;

    const loadLinks = async () => {
      setLinksLoading(true);
      setLinksError(null);

      try {
        const response = await fetch("/api/links");
        const payload = await response.json().catch(() => ({}));

        if (!response.ok || !payload?.success) {
          throw new Error(payload?.error || "Failed to load links");
        }

        if (!cancelled) {
          setUsefulLinks(payload.data ?? []);
        }
      } catch (error: any) {
        if (!cancelled) {
          setLinksError(error?.message || "Unable to fetch links right now.");
        }
      } finally {
        if (!cancelled) {
          setLinksLoading(false);
        }
      }
    };

    void loadLinks();

    return () => {
      cancelled = true;
    };
  }, [status, guardLoading, isPremium]);

  const verifyingAccess = status === "loading" || guardLoading;

  if (!verifyingAccess && !isPremium) {
    return (
      <div className="min-h-screen bg-[#E8E7D5] text-[#001e2b]">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <section className="bg-white border border-[#C1BEBC] rounded-3xl shadow-sm p-8 text-center">
            <h1 className="text-3xl font-bold text-[#001e2b]">Premium access required</h1>
            <p className="mt-4 text-[#3F3E42]">
              We&apos;re redirecting you to upgrade so you can unlock this curated workspace.
            </p>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E8E7D5] text-[#001e2b]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <section className="bg-white border border-[#C1BEBC] rounded-3xl shadow-sm p-8 sm:p-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#001e2b]">Your curated workspace</h1>
          <p className="mt-4 text-lg text-[#3F3E42] max-w-3xl leading-relaxed">
            I keep tabs on the best founder content and drop the standouts here. Dive in, save what resonates,
            and expect fresh drops as the product evolves.
          </p>
        </section>

        <section className="bg-white border border-[#C1BEBC] rounded-3xl shadow-sm p-8 sm:p-10 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-[#001e2b]">Links I found useful for you</h2>
            <p className="mt-2 text-sm text-[#3F3E42]">
              Hover a tile to read why it matters, then pop it open in a new tab when you're ready to go deep.
            </p>
          </div>

          {verifyingAccess ? (
            <p className="text-sm text-[#3F3E42]">Checking your access...</p>
          ) : linksLoading ? (
            <p className="text-sm text-[#3F3E42]">Loading the latest resources...</p>
          ) : linksError ? (
            <p className="text-sm text-red-600">{linksError}</p>
          ) : usefulLinks.length === 0 ? (
            <p className="text-sm text-[#3F3E42]">New resources coming soon. Check back shortly!</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {usefulLinks.map((link) => {
                const videoId = link.youtube?.videoId;
                const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;
                const href = link.youtube?.url ?? "#";
                const displayTitle = link.youtube?.title?.trim() || link.title || "Untitled resource";

                return (
                  <a
                    key={link.id}
                    href={href}
                    target={href === "#" ? "_self" : "_blank"}
                    rel={href === "#" ? undefined : "noopener noreferrer"}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E8E7D5] bg-[#F7F6ED] transition-colors hover:border-[#4DB33D] hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#4DB33D]"
                  >
                    {thumbnailUrl ? (
                      <div className="aspect-video w-full overflow-hidden bg-[#C1BEBC]">
                        <img
                          src={thumbnailUrl}
                          alt={`Preview thumbnail for ${link.title}`}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="aspect-video w-full bg-[#C1BEBC]/40 flex items-center justify-center text-[#3F3E42]">
                        <span>No preview available</span>
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-[#001e2b]/85 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 flex items-center justify-center p-6 text-sm leading-relaxed text-center">
                      {link.description?.trim()
                        ? link.description
                        : "I'll add context for this link soon. For now, jump in and explore!"}
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <h3 className="text-lg font-semibold text-[#001e2b] line-clamp-2">{displayTitle}</h3>

                      {link.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {link.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-[#E8E7D5] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#3F3E42]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <span className="text-sm font-semibold text-[#4DB33D] group-hover:underline">
                        Watch the video
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
