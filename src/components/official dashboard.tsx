import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Search, ChevronDown, ChevronUp, Filter, Bookmark, BookmarkCheck } from "lucide-react"; // Added Bookmark icons
import { addBookmark, removeBookmark, isBookmarked, getBookmarkCount, BookmarkedCareer } from "@/lib/bookmarks"; // Import bookmark utilities

interface CareerData {
  _id: string;
  careerTitle: string;
  category: string;
  slug: string;
  searchKeywords: string[];
  popularity: number;
  "Career Overview": {
    category: string;
    generated: string;
    brief_overview: string;
    daily_workflow_highlights: string[];
    context: string[];
    relevant_communities: string[];
    most_common_unique_names: {
      primary: string;
    };
    archetype: {
      archetype_name: string;
      motivations: string[];
      frustrations: string[];
      behaviors: string[];
      adoption_style: string;
      loyalty_trigger: string;
      quote: string;
    };
    tags_job_title_variations: string[];
  };
  // Other data properties...
}

interface DashboardProps {
  slug?: string;
}

// Reusable UI components, same as dashboard.tsx
const Pill = ({ children }: { children: React.ReactNode }) => (
  <Badge
    variant="secondary"
    className="rounded-full px-3 py-1 text-xs bg-[#E8E7D5] text-[#3F3E42] border border-[#C1BEBC]"
  >
    {children}
  </Badge>
);

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-5 space-y-1 text-base text-[#3F3E42]">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

const BrandHeader: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className = "" }) => (
  <span className={`font-bold text-[#4DB33D] text-2xl sm:text-3xl ${className}`}>{children}</span>
);

const SubHeader: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className = "" }) => (
  <span className={`font-semibold text-[#3F3E42] text-lg ${className}`}>{children}</span>
);

export default function OfficialDashboard({ slug }: DashboardProps) {
  // Existing state variables
  const router = useRouter();
  const [data, setData] = useState<CareerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{careerTitle: string, slug: string}[]>([]);
  const [showResults, setShowResults] = useState(false);
  
  // New state variables for bookmarks
  const [isCurrentCareerBookmarked, setIsCurrentCareerBookmarked] = useState(false);
  const [bookmarkMessage, setBookmarkMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);
  const [bookmarksCount, setBookmarksCount] = useState(0);

  // Check if current career is bookmarked on data load
  useEffect(() => {
    if (data?.slug) {
      setIsCurrentCareerBookmarked(isBookmarked(data.slug));
      setBookmarksCount(getBookmarkCount());
    }
  }, [data]);

  // Fetch career data on mount or when slug changes
  useEffect(() => {
    const fetchCareerData = async () => {
      try {
        setLoading(true);
        
        // Get slug from router if not passed directly as prop
        const routerSlug = router.query.slug as string;
        const slugToUse = slug || routerSlug;
        
        // If no slug provided but we have a stored slug in localStorage, use that
        // This helps maintain the same career on page reload
        const storedSlug = localStorage.getItem('currentCareerSlug');
        
        let url;
        if (slugToUse) {
          // URL parameter or prop takes priority
          url = `/api/careers/${slugToUse}`;
          // Store this slug for future reloads
          localStorage.setItem('currentCareerSlug', slugToUse);
        } else if (storedSlug) {
          // Fall back to stored slug if available
          url = `/api/careers/${storedSlug}`;
        } else {
          // Only fetch random if no slug provided and nothing in storage
          url = `/api/careers/random`;
        }
        
        const response = await fetch(url);
        const result = await response.json();
        
        if (result.success) {
          setData(result.data);
          
          // Store the slug from the fetched data if it was a random fetch
          if (!slugToUse && !storedSlug) {
            localStorage.setItem('currentCareerSlug', result.data.slug);
          }
        } else {
          setError(result.message || 'Career not found');
        }
      } catch (err) {
        setError('Failed to load career data');
        console.error('Error fetching career:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCareerData();
  }, [slug, router.query.slug]); // Add router.query.slug as a dependency

  // Handle search input changes
  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (query.length >= 3) {
      try {
        const response = await fetch(`/api/careers/search?q=${encodeURIComponent(query)}&limit=20`);
        const result = await response.json();
        
        if (result.success) {
          setSearchResults(result.data.careers.map((c: any) => ({
            careerTitle: c.careerTitle
              .replace(/^(modified\s*)+/i, "")
              .replace(/\s*complete$/i, "")
              .trim(),
            slug: c.slug
          })));
          setShowResults(true);
        }
      } catch (err) {
        console.error('Search error:', err);
      }
    } else {
      setShowResults(false);
    }
  };

  // Handle search submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Navigate to specific career (no double-click, no blur issues)
  const navigateToCareer = (slug: string) => {
    setShowResults(false); // close dropdown explicitly
    router.push({ pathname: "/official-dashboard", query: { slug } });
  };

  // Toggle bookmark function
  const toggleBookmark = () => {
    if (!data) return;
    
    const slug = data.slug;
    const title = data.careerTitle
      .replace(/^(modified\s*)+/i, "")
      .replace(/\s*complete$/i, "")
      .trim();
    
    if (isCurrentCareerBookmarked) {
      // Remove bookmark
      if (removeBookmark(slug)) {
        setIsCurrentCareerBookmarked(false);
        setBookmarkMessage({ text: "Removed from bookmarks", type: "success" });
        setBookmarksCount(prev => prev - 1);
      }
    } else {
      // Add bookmark
      const result = addBookmark({
        slug,
        title,
        category: data.category,
        addedAt: Date.now()
      });
      
      if (result.success) {
        setIsCurrentCareerBookmarked(true);
        setBookmarkMessage({ text: "Added to bookmarks", type: "success" });
        setBookmarksCount(prev => prev + 1);
      } else {
        setBookmarkMessage({ text: result.message || "Failed to bookmark", type: "error" });
      }
    }
    
    // Clear message after 3 seconds
    setTimeout(() => {
      setBookmarkMessage(null);
    }, 3000);
  };
  
  // View bookmarks function
  const viewBookmarks = () => {
    router.push('/search?showBookmarks=true');
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#E8E7D5] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4DB33D] mx-auto mb-4"></div>
          <div className="text-[#3F3E42] text-lg">Loading career insights...</div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#E8E7D5] flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ {error}</div>
          <button 
            onClick={() => window.location.href = '/search'}
            className="bg-[#4DB33D] text-white px-6 py-2 rounded-lg hover:bg-[#3FA037]"
          >
            Browse All Careers
          </button>
        </div>
      </div>
    );
  }

  const cv = data["Career Overview"];

  return (
    <div className="min-h-screen bg-[#E8E7D5] text-[#3F3E42]">
      {/* Simplified search bar section */}
      <div className="sticky top-0 z-50 bg-[#E8E7D5] border-b border-[#C1BEBC] py-4">
        <div className="max-w-3xl mx-auto px-4 relative flex flex-col items-center">
          <div className="flex gap-3 w-full justify-center">
            {/* Browse button */}
            <button
              type="button"
              onClick={() => router.push('/search')}
              className="flex items-center gap-2 bg-[#4DB33D] text-white py-2.5 px-6 rounded-md hover:bg-[#3FA037] transition-colors"
            >
              <Filter size={18} />
              <span className="font-medium">Browse & Search All Careers</span>
            </button>
            
            {/* View bookmarks button */}
            <button
              type="button"
              onClick={viewBookmarks}
              className="flex items-center gap-2 bg-white border border-[#C1BEBC] py-2.5 px-4 rounded-md hover:bg-gray-50 transition-colors"
            >
              <Bookmark size={18} />
              <span className="font-medium">{bookmarksCount}/10</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Bookmark message toast */}
      {bookmarkMessage && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-md shadow-md ${
          bookmarkMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {bookmarkMessage.text}
        </div>
      )}
      
      {/* Header */}
      <header className="sticky top-16 z-10 bg-[#E8E7D5]/80 backdrop-blur border-b border-[#C1BEBC]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{data?.careerTitle
              .replace(/^(modified\s*)+/i, "")
              .replace(/\s*complete$/i, "")
              .trim()}
            </h1>
            <p className="text-base text-[#3F3E42]/80">Career insights, journey, models, pricing, compliance, UX, and strategy</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Bookmark toggle button */}
            <button
              onClick={toggleBookmark}
              className={`flex items-center gap-2 p-2 rounded-full transition-colors
                ${isCurrentCareerBookmarked 
                  ? 'bg-[#4DB33D]/10 text-[#4DB33D]' 
                  : 'hover:bg-gray-100 text-gray-400 hover:text-[#4DB33D]'}
              `}
              aria-label={isCurrentCareerBookmarked ? "Remove from bookmarks" : "Add to bookmarks"}
              title={isCurrentCareerBookmarked ? "Remove from bookmarks" : "Add to bookmarks"}
            >
              {isCurrentCareerBookmarked ? (
                <>
                  <BookmarkCheck size={24} />
                  <span className="font-semibold text-[#4DB33D]">Bookmarked</span>
                </>
              ) : (
                <>
                  <Bookmark size={24} />
                  <span className="font-semibold text-[#3F3E42]">Bookmark</span>
                </>
              )}
            </button>
            
            {/* Category pill */}
            <div className="hidden sm:block">
              <Pill>{data?.category}</Pill>
            </div>
          </div>
        </div>
      </header>

      {/* Main content with tabs - same structure as dashboard.tsx */}
      <main className="max-w-7xl mx-auto px-2 sm:px-6 py-4 sm:py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-2 xs:grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 w-full bg-white border border-[#C1BEBC] rounded-t-xl p-1">
            {[
              ["overview", "Career"],
              ["journey", "Journey"],
              ["business", "Business Models"],
              ["pricing", "Pricing"],
              ["nonneg", "Non-Negotiables"],
              ["research", "Research"],
              ["ux", "UX/UI"],
              ["founder", "Founder Insights"],
            ].map(([value, label]) => (
              <TabsTrigger
                key={value}
                value={value}
                className="text-xs xs:text-sm font-medium text-[#3F3E42] data-[state=active]:bg-[#4DB33D] data-[state=active]:text-white rounded-lg transition-colors px-2 py-2"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Career Overview Tab */}
          <TabsContent value="overview">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="overview-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="text-base text-neutral-700">
                  This section gives you a comprehensive overview of the selected career, including its main responsibilities, daily workflow, context, archetype, and related communities. Use it to quickly understand the role and its unique characteristics.
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <div className="grid lg:grid-cols-3 gap-6">
              <Card className="rounded-2xl shadow-sm lg:col-span-2 bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <BrandHeader>Brief Overview</BrandHeader>
                </CardHeader>
                <CardContent className="pt-0 text-base text-[#3F3E42]">
                  <p>{cv.brief_overview}</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-3xl font-extrabold text-[#4DB33D] text-center">Primary Title</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 flex justify-center">
                  <Badge className="bg-[#4DB33D] hover:bg-[#3FA037] text-white rounded-full text-lg px-6 py-2">
                    {cv.most_common_unique_names.primary}
                  </Badge>
                </CardContent>
              </Card>
            </div>

            {/* Rest of the Career overview tab content... */}
            <div className="grid lg:grid-cols-2 gap-6 mt-6">
              <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <BrandHeader>Daily Workflow Highlights</BrandHeader>
                </CardHeader>
                <CardContent className="pt-0">
                  <List items={cv.daily_workflow_highlights} />
                </CardContent>
              </Card>
              <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <BrandHeader>Context</BrandHeader>
                </CardHeader>
                <CardContent className="pt-0">
                  <List items={cv.context} />
                </CardContent>
              </Card>
            </div>

            {/* Archetype and Communities */}
            <div className="grid lg:grid-cols-3 gap-6 mt-6">
              <Card className="rounded-2xl shadow-sm lg:col-span-2 bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <BrandHeader>Archetype – {cv.archetype.archetype_name}</BrandHeader>
                </CardHeader>
                <CardContent className="pt-0 grid sm:grid-cols-3 gap-4 text-sm">
                  <div className="rounded-xl bg-[#F6FDEB] border border-[#C1BEBC] p-4">
                    <div className="font-semibold mb-2 text-[#4DB33D]">Motivations</div>
                    <List items={cv.archetype.motivations} />
                  </div>
                  <div className="rounded-xl bg-[#FFF5F5] border border-[#FBBF24] p-4">
                    <div className="font-semibold mb-2 text-[#D97706]">Frustrations</div>
                    <List items={cv.archetype.frustrations} />
                  </div>
                  <div className="rounded-xl bg-[#EFF6FF] border border-[#60A5FA] p-4">
                    <div className="font-semibold mb-2 text-[#2563EB]">Behaviors</div>
                    <List items={cv.archetype.behaviors} />
                  </div>
                  <Separator className="col-span-full my-1 bg-[#C1BEBC]" />
                  <div className="col-span-full text-xs text-[#3F3E42]/80">
                    <span className="font-semibold">Adoption style:</span>{" "}
                    <span className="text-[#4DB33D] font-semibold">{cv.archetype.adoption_style}</span>
                  </div>
                  <div className="col-span-full rounded-xl bg-[#E8E7D5] border border-[#C1BEBC] p-4 text-base text-[#3F3E42] italic font-medium">
                    <span className="block text-[#3F3E42]">"{cv.archetype.quote}"</span>
                  </div>
                </CardContent>
              </Card>
              <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <BrandHeader>Relevant Communities</BrandHeader>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-2">
                    {cv.relevant_communities.map((c: string) => (
                      <Pill key={c}>{c}</Pill>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Title variations */}
            <Card className="rounded-2xl shadow-sm mt-6 bg-white border border-[#C1BEBC]">
              <CardHeader className="pb-2">
                <BrandHeader>Title Variations</BrandHeader>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-2">
                  {cv.tags_job_title_variations.map((t: string) => (
                    <Badge key={t} variant="outline" className="rounded-full border-[#C1BEBC] text-[#3F3E42]">{t}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Repeat Accordion for other sections as needed */}
          </TabsContent>

          {/* Customer Journey */}
          <TabsContent value="journey">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="journey-section-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="text-base text-neutral-700">
                  This section breaks down the customer journey for this career, highlighting key stages, what users value, barriers, and design implications—helping you design better products and services.
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {data["Customer Journey Considerations"] && (
              <Accordion type="single" collapsible className="w-full">
                {data["Customer Journey Considerations"].map((stage: any, idx: number) => (
                  <AccordionItem key={idx} value={`stage-${idx}`} className="border-b border-[#C1BEBC]">
                    <AccordionTrigger className="text-base font-medium">
                      <BrandHeader className="text-base font-medium">{stage.Stage}</BrandHeader>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="grid lg:grid-cols-3 gap-6">
                        <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                          <CardHeader className="pb-2">
                            <BrandHeader>What They Value</BrandHeader>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <List items={stage["What They Value"]} />
                          </CardContent>
                        </Card>
                        <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                          <CardHeader className="pb-2">
                            <BrandHeader>Barriers & Risks</BrandHeader>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <List items={stage["Barriers & Risks"]} />
                          </CardContent>
                        </Card>
                        <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                          <CardHeader className="pb-2">
                            <BrandHeader>Design Implications</BrandHeader>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <List items={stage["Design Implication for Startup"]} />
                          </CardContent>
                        </Card>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </TabsContent>

          {/* Business Models */}
          <TabsContent value="business">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="business-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="text-base text-neutral-700">
                  This section presents suggested business models that fit this career, including when each model works best and its category fit. Use it to explore monetization and value delivery options.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            {data["Business Model Suggestions"] && (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {data["Business Model Suggestions"].map((model: any, i: number) => (
                  <Card key={i} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                      <BrandHeader>{model.Model}</BrandHeader>
                      <Badge className="bg-[#4DB33D] hover:bg-[#3FA037] text-white">Model</Badge>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      <div>
                        <SubHeader>When It Fits Best</SubHeader>
                        <List items={model["When It Fits Best"]} />
                      </div>
                      <div>
                        <SubHeader>Category Fit</SubHeader>
                        <List items={model["Category Fit"]} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
          
          {/* Pricing */}
          <TabsContent value="pricing">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="pricing-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="text-base text-neutral-700">
                  This section details pricing strategies relevant to this career, including descriptions, best fit, pros, and cons. Use it to inform your own pricing approach.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            {data["Pricing Strategies"] && (
              <ScrollArea className="h-[70vh] rounded-2xl border border-[#C1BEBC] p-4 bg-white">
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {data["Pricing Strategies"].map((strategy: any, i: number) => (
                    <Card key={i} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                      <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <BrandHeader>{strategy.Strategy}</BrandHeader>
                        <Badge variant="outline" className="border-[#C1BEBC] text-[#3F3E42]">Pricing</Badge>
                      </CardHeader>
                      <CardContent className="pt-0 space-y-3">
                        <div>
                          <SubHeader>Description</SubHeader>
                          {Array.isArray(strategy.Description) ? <List items={strategy.Description} /> : (
                            <p className="text-base text-[#3F3E42]">{strategy.Description}</p>
                          )}
                        </div>
                        <div>
                          <SubHeader>Best Fit</SubHeader>
                          <List items={strategy["Best Fit"]} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <SubHeader>Pros</SubHeader>
                            <List items={strategy.Pros} />
                          </div>
                          <div>
                            <SubHeader>Cons</SubHeader>
                            <List items={strategy.Cons} />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
          
          {/* Non-Negotiables */}
<TabsContent value="nonneg">
  <Accordion type="single" collapsible className="mb-4">
    <AccordionItem value="nonneg-explanation">
      <AccordionTrigger className="text-lg font-semibold">
        What does this section help you do?
      </AccordionTrigger>
      <AccordionContent className="text-base text-neutral-700">
        This section lists the essential requirements and standards ("table stakes") for this career, along with founder framing to help you understand why each is critical.
      </AccordionContent>
    </AccordionItem>
  </Accordion>
  {Array.isArray(data["Non-Negotiables (Table Stakes)"]) ? (
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
      {data["Non-Negotiables (Table Stakes)"].map((n: any, i: number) => (
        <Card key={i} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
          <CardHeader className="pb-2">
            <BrandHeader className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#4DB33D]" /> 
              {n.Requirement ?? n["Requirement"] ?? "Unknown Requirement"}
            </BrandHeader>
          </CardHeader>

          <CardContent className="pt-0 text-base text-[#3F3E42]">
            {n.FounderFraming
              ?? n["Founder Framing"]
              ?? n.founderFraming
              ?? n.founder_framing
              ?? "No founder framing available"}
          </CardContent>
        </Card>
      ))}
    </div>
  ) : null}
</TabsContent>
          
          {/* Research */}
          <TabsContent value="research">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="research-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="text-base text-neutral-700">
                  This section summarizes research findings, unsolved problems, and startup opportunities related to this career, helping you spot gaps and innovation areas.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            {data["Startup Opportunity Research Report"] && (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {data["Startup Opportunity Research Report"].map((item: any, idx: number) => (
                  <Card key={idx} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xl font-bold text-[#4DB33D]">{item.Problem}</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 text-sm text-[#3F3E42]/80 space-y-2">
                      <div>
                        <span className="font-semibold">Description: </span>
                        {item.Description}
                      </div>
                      <div>
                        <span className="font-semibold">Why Unsolved: </span>
                        {item["Why Unsolved"]}
                      </div>
                      <div>
                        <span className="font-semibold">Who is Most Affected: </span>
                        {item["Who is Most Affected"]}
                      </div>
                      <div>
                        <span className="font-semibold">Startup Opportunity: </span>
                        {item["Startup Opportunity"]}
                      </div>
                      {item["Reddit Quotes"] && item["Reddit Quotes"].length > 0 && (
                        <div className="bg-[#E8E7D5] rounded p-2 text-xs">
                          <span className="font-semibold">Reddit Quote: </span>
                          "{item["Reddit Quotes"][0].Quote}"
                          <br />
                          <span className="text-[#007C3D]">{item["Reddit Quotes"][0].Source}</span>
                        </div>
                      )}
                      <div className="flex gap-2 mt-2">
                        <Badge className="bg-[#4DB33D] text-white">{item.Importance}</Badge>
                        <Badge className="bg-[#C1BEBC] text-[#3F3E42]">{item.Frequency}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
          
          {/* UX/UI */}
          <TabsContent value="ux">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="ux-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="text-base text-neutral-700">
                  This section provides UX/UI guidance tailored to this career, including key traits, implications, and actionable design advice for building better products.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            {data["UX/UI Design Guidance Table"] && (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {data["UX/UI Design Guidance Table"].map((row: any, i: number) => (
                  <Card key={i} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                    <CardHeader className="pb-2 flex items-center justify-between">
                      <BrandHeader>{row.Trait}</BrandHeader>
                      <Badge variant="outline" className="border-[#C1BEBC] text-[#3F3E42]">Priority {row.Priority}</Badge>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3 text-sm">
                      <div>
                        <SubHeader>Level</SubHeader>
                        <p className="text-[#3F3E42]">{row["Level (Example)"]}</p>
                      </div>
                      <div>
                        <SubHeader>Implication</SubHeader>
                        <p className="text-[#3F3E42]">{row.Implication}</p>
                      </div>
                      <div>
                        <SubHeader>Design Action</SubHeader>
                        <p className="text-[#3F3E42]">{row["Design Action"]}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
          
          {/* Founder Insights */}
          <TabsContent value="founder">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="founder-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="text-base text-neutral-700">
                  This section shares founder insights, lessons learned, and practical tips specific to this career, helping you avoid common pitfalls and accelerate your progress.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            {data["Founder Insights"] && (
              <div className="grid lg:grid-cols-2 gap-6">
                {Object.entries(data["Founder Insights"]).map(([key, value]) => (
                  <Card key={key} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                    <CardHeader className="pb-2">
                      <BrandHeader>{key.replace(/([A-Z])/g, " $1").trim()}</BrandHeader>
                    </CardHeader>
                    <CardContent className="pt-0 text-sm">
                      {Array.isArray(value) ? <List items={value as string[]} /> : (
                        <pre className="text-xs whitespace-pre-wrap text-[#3F3E42]">{JSON.stringify(value, null, 2)}</pre>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// Export as Dashboard for routing
export { OfficialDashboard as Dashboard };