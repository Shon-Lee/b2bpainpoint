import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import { Search, Filter, Bookmark, BookmarkCheck, X, Shuffle, Mail, Calendar, Users, MessageSquare, ChevronDown, ChevronUp, ExternalLink } from "lucide-react"; // Added Shuffle icon
import { 
  addBookmark, 
  removeBookmark, 
  isBookmarked, 
  getBookmarks,
  getBookmarkCount,
  BookmarkedCareer 
} from '../lib/bookmarks';
import { useSession } from 'next-auth/react';
import { useToast } from "@/hooks/use-toast";
import { usePremiumGuard } from '@/hooks/use-premium-guard';
import { Loader2 } from "lucide-react";
import Navbar from '@/components/Navbar'; // Add this import
import Footer from '@/components/Footer'; // Add this import

// Add this above your component
const ENCOURAGEMENTS = [
  "Hey, I know it’s heavy sometimes. But remember — you started this for a reason. You’ve already done the hardest part: showing up when it’s hard. Keep going, even if it’s just one step today.",
  "You’re doing something most people don’t have the guts to try. Yeah, it’s messy and uncertain, but that’s what building looks like in real life. Don’t forget to be proud of how far you’ve come.",
  "It’s okay if today feels like a slog. Every founder hits that wall. Just breathe, reset, and keep moving — even small progress is still progress.",
  "You don’t have to have it all figured out. No one does. Just keep showing up and doing the work — that’s what separates dreamers from builders.",
  "I know it’s tough, but look — you’ve made it through every “impossible” day so far. You’re still here. That’s something to be proud of."
];

export default function SearchPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { toast } = useToast();
  const { isPremium, isLoading, user } = usePremiumGuard('Search feature');
  
  // Check if user is premium
  const isPremiumUser = session?.user?.role === 'premium1' || 
                       session?.user?.role === 'premium2' || 
                       session?.user?.role === 'admin';

  // State for text search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Client-side protection for premium route
  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(router.asPath)}`);
      return;
    }
    
    if (!isPremiumUser) {
      router.replace('/#pricing?message=premium-required');
      toast({
        title: "Premium Required",
        description: "Search feature is only available with a premium subscription",
        variant: "destructive",
      });
    }
  }, [session, status, isPremiumUser, router, toast]);
  
  // State for category search
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categoryResults, setCategoryResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Add bookmark state
  const [bookmarks, setBookmarks] = useState<BookmarkedCareer[]>([]);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [bookmarkMessage, setBookmarkMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);

  // Add new state for random selection
  const [randomLoading, setRandomLoading] = useState(false);

  // Add this state variable with your other state variables
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);

  // Add this state inside your component
  const [showFounderSupport, setShowFounderSupport] = useState(false);

  // New state for greeting popup
  const [showGreeting, setShowGreeting] = useState(false);
  const [greetingMsg, setGreetingMsg] = useState("");

  // Create debounced search function
  const debouncedSearch = useCallback(
    // Add debouncing to prevent too many API calls
    debounce(async (query: string) => {
      if (query.length < 2) {
        setSearchResults([]);
        return;
      }
      
      try {
        setIsSearching(true);
        const response = await fetch(`/api/careers/search?q=${encodeURIComponent(query)}&limit=50`);
        const result = await response.json();
        
        if (result.success) {
          setSearchResults(result.data.careers);
          // Clear any selected category when searching by text
          setSelectedCategory(null);
        }
      } catch (error) {
        console.error('Error searching careers:', error);
      } finally {
        setIsSearching(false);
      }
    }, 300), // 300ms delay before search executes
    []
  );

  // Get query from URL if available
  useEffect(() => {
    if (router.query.q) {
      const query = router.query.q as string;
      setSearchQuery(query);
      debouncedSearch(query);
    }
  }, [router.query.q, debouncedSearch]);

  // Fetch all categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/careers/categories');
        const data = await response.json();
        
        if (data.success) {
          const fetchedCategories = data.data.categories;
          setCategories(fetchedCategories);
          
          // Select a random category on initial load
          if (!initialLoadComplete && !router.query.q && fetchedCategories.length > 0) {
            const randomIndex = Math.floor(Math.random() * fetchedCategories.length);
            const randomCategory = fetchedCategories[randomIndex];
            
            // Set the random category
            setSelectedCategory(randomCategory);
            
            // Fetch careers for this category
            fetchCategoryResults(randomCategory);
          }
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoading(false);
        setInitialLoadComplete(true);
      }
    };

    fetchCategories();
  }, [initialLoadComplete, router.query.q]);

  // Load bookmarks on mount
  useEffect(() => {
    setBookmarks(getBookmarks());
  }, []);

  // Show greeting popup only once per session
  useEffect(() => {
    if (typeof window !== "undefined" && !sessionStorage.getItem("searchGreeted")) {
      // Pick a random encouragement
      const idx = Math.floor(Math.random() * ENCOURAGEMENTS.length);
      setGreetingMsg(ENCOURAGEMENTS[idx]);
      setShowGreeting(true);
      sessionStorage.setItem("searchGreeted", "1");
    }
  }, []);

  // Handle search input changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    // Search as you type
    debouncedSearch(query);
    
    // Update URL but only for non-empty queries and use debouncing
    if (query.length >= 2) {
      updateUrlWithDelay(query);
    } else if (query.length === 0) {
      // Clear URL param when search is cleared
      router.push('/search', undefined, { shallow: true });
    }
  };

  // Debounced URL update (separate from search to avoid too many history entries)
  const updateUrlWithDelay = useCallback(
    debounce((query: string) => {
      router.push({
        pathname: '/search',
        query: { q: query }
      }, undefined, { shallow: true });
    }, 1000), // 1s delay for URL updates (longer than search debounce)
    []
  );

  // Handle form submission (still useful for pressing Enter)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // No need to call search again as it happens on input change
    
    // Update URL immediately on form submit
    if (searchQuery.length >= 2) {
      router.push({
        pathname: '/search',
        query: { q: searchQuery }
      }, undefined, { shallow: true });
    }
  };

  // Add this helper function to fetch category results (extracted from handleCategoryClick)
  const fetchCategoryResults = async (category: string) => {
    setLoading(true);
    
    try {
      const response = await fetch(`/api/careers/search?category=${encodeURIComponent(category)}&limit=1000`);
      const data = await response.json();
      
      if (data.success) {
        setCategoryResults(data.data.careers);
      }
    } catch (error) {
      console.error('Error fetching category results:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle category selection
  const handleCategoryClick = async (category: string) => {
    setSelectedCategory(category);
    
    // Clear text search results when browsing by category
    setSearchQuery("");
    setSearchResults([]);
    
    // Use the shared function
    fetchCategoryResults(category);
  };

  // Handle bookmark toggling
  const toggleBookmark = (career: { slug: string, careerTitle: string, category?: string }) => {
    const slug = career.slug;
    
    if (isBookmarked(slug)) {
      // Remove bookmark
      if (removeBookmark(slug)) {
        setBookmarkMessage({ text: "Removed from bookmarks", type: "success" });
        setBookmarks(getBookmarks()); // Update state
      }
    } else {
      // Add bookmark
      const result = addBookmark({
        slug,
        title: cleanTitle(career.careerTitle),
        category: career.category,
        addedAt: Date.now()
      });
      
      if (result.success) {
        setBookmarkMessage({ text: "Added to bookmarks", type: "success" });
      } else {
        setBookmarkMessage({ text: result.message || "Failed to bookmark", type: "error" });
      }
      
      setBookmarks(getBookmarks()); // Update state
    }
    
    // Clear message after 3 seconds
    setTimeout(() => {
      setBookmarkMessage(null);
    }, 3000);
  };

  // Helper function to clean career titles
  const cleanTitle = (title: string) => {
    return title
      .replace(/^(modified\s*)+/i, "")
      .replace(/\s*complete$/i, "")
      .trim();
  };

  // Add this function to convert slug to encoded ID
  const navigateToCareer = async (slug: string) => {
    if (!isPremiumUser) {
      // If not premium, redirect to pricing page with a message
      router.push('/#pricing?message=premium-required');
      toast({
        title: "Premium Required",
        description: "You need a premium subscription to view career details",
        variant: "destructive",
      });
      return;
    }
    
    try {
      // First convert the slug to an encoded ID
      const response = await fetch('/api/career/map-id', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ slug }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Navigate using the encoded ID
        router.push(`/career/${data.id}`);
      } else {
        console.error('Error getting career ID:', data.message);
        // Since /dashboard is just a demo, let's redirect to somewhere else
        router.push(`/search?error=not-found`);
      }
    } catch (error) {
      console.error('Error navigating to career:', error);
      router.push(`/search?error=server-error`);
    }
  };

  // Handle fetching a random career
  const handleRandomCareer = async (fromCategory: boolean = false) => {
    try {
      setRandomLoading(true);
      
      // Build the API URL
      let url = '/api/careers/random';
      if (fromCategory && selectedCategory) {
        url += `?category=${encodeURIComponent(selectedCategory)}`;
      }
      
      const response = await fetch(url);
      const result = await response.json();
      
      if (result.success) {
        // Use the same secure navigation approach instead of direct slug
        navigateToCareer(result.data.slug);
      } else {
        alert('No career found. Please try again.');
      }
    } catch (error) {
      console.error('Error fetching random career:', error);
      alert('Failed to load a random career. Please try again.');
    } finally {
      setRandomLoading(false);
    }
  };

  // Client-side protection as a backup to middleware
  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(router.asPath)}`);
      return;
    }
    
    if (!isPremiumUser) {
      router.replace('/#pricing?message=premium-required');
      toast({
        title: "Premium Required",
        description: "Search feature is only available with a premium subscription",
        variant: "destructive",
      });
    }
  }, [session, status, isPremiumUser, router, toast]);
  
  // If still checking auth status or not premium, show loading
  if (isLoading || !isPremium) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#3FA037]" />
        <span className="ml-2">Loading...</span>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-[#E8E7D5] text-[#3F3E42] flex flex-col">
      {/* Add Navbar */}
      <Navbar />
      
      {/* Main content - wrapping all your existing content */}
      <div className="flex-grow">
        <header className="bg-[#E8E7D5] border-b border-[#C1BEBC] py-4">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Career Explorer</h1>
                <p className="text-base text-[#3F3E42]/80">Search by name or browse by category</p>
              </div>
              
              {/* Bookmarks toggle button */}
              <button
                onClick={() => setShowBookmarks(!showBookmarks)}
                className={`flex items-center gap-2 px-4 py-2 border border-[#C1BEBC] rounded-md transition-colors
                  ${showBookmarks ? "bg-[#4DB33D] text-white" : "bg-white hover:bg-[#E8E7D5] text-[#4DB33D]"}
                `}
                title="View your bookmarked careers"
              >
                {showBookmarks ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                <span className="font-semibold">
                  {showBookmarks ? "Bookmarked Careers" : `Bookmarks (${getBookmarkCount()})`}
                </span>
              </button>
            </div>
          </div>
        </header>
        
        {/* Bookmark message toast */}
        {bookmarkMessage && (
          <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-md shadow-md ${
            bookmarkMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {bookmarkMessage.text}
          </div>
        )}
        
        {/* Bookmarks panel */}
        {showBookmarks && (
          <div className="bg-white border-b border-[#C1BEBC] shadow-sm">
            <div className="max-w-7xl mx-auto px-6 py-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-[#4DB33D]">Your Bookmarked Careers</h2>
                <span className="text-sm text-gray-500">{bookmarks.length} of 10 saved</span>
              </div>
              
              {bookmarks.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {bookmarks.map((bookmark) => (
                    <div key={bookmark.slug} className="flex items-center border rounded-md p-3 bg-[#E8E7D5]/30">
                      <button
                        onClick={() => navigateToCareer(bookmark.slug)}
                        className="flex-grow text-left truncate hover:underline"
                      >
                        {bookmark.title}
                      </button>
                      <button
                        onClick={() => toggleBookmark({ slug: bookmark.slug, careerTitle: bookmark.title, category: bookmark.category })}
                        className="ml-2 text-gray-500 hover:text-red-500"
                        aria-label="Remove bookmark"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center py-8 text-gray-500">You haven't bookmarked any careers yet</p>
              )}
            </div>
          </div>
        )}
        
        <main className="max-w-7xl mx-auto px-4 py-6">
          {/* Random career buttons section */}
          <div className="mb-8 flex flex-wrap gap-4 justify-center">
            <button
              onClick={() => handleRandomCareer(false)}
              disabled={randomLoading}
              className="flex items-center gap-2 bg-[#4DB33D] text-white py-2.5 px-6 rounded-md hover:bg-[#3FA037] transition-colors disabled:opacity-50"
            >
              <Shuffle size={18} />
              <span className="font-medium">
                {randomLoading ? 'Finding random career...' : 'Random Career from All'}
              </span>
            </button>
            
            {selectedCategory && (
              <button
                onClick={() => handleRandomCareer(true)}
                disabled={randomLoading}
                className="flex items-center gap-2 bg-[#E8E7D5] border border-[#4DB33D] text-[#4DB33D] py-2.5 px-6 rounded-md hover:bg-[#E8E7D5]/70 transition-colors disabled:opacity-50"
              >
                <Shuffle size={18} />
                <span className="font-medium">
                  {randomLoading ? 'Finding random career...' : `Random Career from ${selectedCategory}`}
                </span>
              </button>
            )}
          </div>

          {/* Search by name section */}
          <div className="mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-[#C1BEBC]">
              <h2 className="text-xl font-semibold mb-4 text-[#4DB33D]">Find by Career Name</h2>
              
              <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search careers by name or keyword..."
                    className="w-full p-3 pr-10 border border-[#C1BEBC] rounded-md"
                    aria-label="Search careers"
                  />
                  <div className="absolute right-3 top-3 text-gray-400">
                    <Search size={20} />
                  </div>
                </div>
                <button
                  type="submit"
                  className="bg-[#4DB33D] text-white px-6 py-3 rounded-md hover:bg-[#3FA037] transition-colors"
                >
                  Search
                </button>
              </form>
              
              {/* Search results - show based on query existence rather than submission */}
              {searchQuery.length >= 2 && (
                <div className="mt-4">
                  {isSearching ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4DB33D]"></div>
                    </div>
                  ) : searchResults.length > 0 ? (
                    <>
                      <h3 className="text-lg font-medium mb-3">Found {searchResults.length} careers for "{searchQuery}"</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {searchResults.map((career, idx) => (
                          <div key={idx} className="flex border border-[#C1BEBC] rounded-md hover:bg-gray-50">
                            <button
                              onClick={() => navigateToCareer(career.slug)}
                              className="text-left px-4 py-3 flex-grow truncate"
                            >
                              {cleanTitle(career.careerTitle)}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleBookmark(career);
                              }}
                              className="px-3 border-l border-[#C1BEBC] flex items-center"
                              aria-label={isBookmarked(career.slug) ? "Remove from bookmarks" : "Add to bookmarks"}
                            >
                              {isBookmarked(career.slug) ? 
                                <BookmarkCheck size={18} className="text-[#4DB33D]" /> : 
                                <Bookmark size={18} className="text-gray-400 hover:text-[#4DB33D]" />
                              }
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="text-center py-4">No careers found matching "{searchQuery}"</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Browse by category section */}
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-[#4DB33D]">Browse by Category</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left Column - Categories List */}
            <div className="border rounded-lg bg-white p-4 shadow-sm">
              <h3 className="font-medium mb-3">Categories</h3>
              
              {loading && categories.length === 0 ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4DB33D]"></div>
                </div>
              ) : (
                <div className="space-y-1">
                  {categories.map((category, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleCategoryClick(category)}
                      className={`w-full text-left px-3 py-2 rounded-md transition-colors ${
                        selectedCategory === category 
                          ? 'bg-[#4DB33D] text-white' 
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column - Career Results */}
            <div className="md:col-span-2 border rounded-lg bg-white p-4 shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium">
                  {selectedCategory ? `Careers in ${selectedCategory}` : 'Select a category'}
                </h3>
                
                {/* Random from category button (small version) for narrow screens */}
                {selectedCategory && (
                  <button
                    onClick={() => handleRandomCareer(true)}
                    disabled={randomLoading}
                    className="md:hidden flex items-center gap-1 text-xs bg-[#E8E7D5] border border-[#4DB33D] text-[#4DB33D] py-1 px-2 rounded-md hover:bg-[#E8E7D5]/70 transition-colors disabled:opacity-50"
                  >
                    <Shuffle size={14} />
                    <span>Random</span>
                  </button>
                )}
              </div>
              
              {selectedCategory ? (
                loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4DB33D]"></div>
                  </div>
                ) : categoryResults.length > 0 ? (
                  // Remove max-height and overflow properties to display all careers without scrolling
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pr-2">
                    {categoryResults.map((career, idx) => (
                      <div key={idx} className="flex border rounded-md hover:bg-gray-50">
                        <button
                          onClick={() => navigateToCareer(career.slug)}
                          className="text-left px-4 py-3 flex-grow truncate"
                        >
                          {cleanTitle(career.careerTitle)}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(career);
                          }}
                          className="px-3 border-l border-gray-200 flex items-center"
                          aria-label={isBookmarked(career.slug) ? "Remove from bookmarks" : "Add to bookmarks"}
                        >
                          {isBookmarked(career.slug) ? 
                            <BookmarkCheck size={18} className="text-[#4DB33D]" /> : 
                            <Bookmark size={18} className="text-gray-400 hover:text-[#4DB33D]" />
                          }
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center py-8">No careers found in this category.</p>
                )
              ) : (
                <p className="text-center text-gray-500 py-8">
                  Select a category from the left to view careers
                </p>
              )}
            </div>
          </div>

          {/* Resources & Support section */}
          <div className="mt-12 border-t border-[#C1BEBC] pt-8">
            <h2 className="text-xl font-semibold text-center mb-8 text-[#4DB33D]">Resources & Support</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {/* Feedback Button - Changed to mailto link */}
              <a
                href="mailto:shonlee.ha@gmail.com?subject=Feedback"
                className="flex flex-col items-center justify-center gap-3 p-6 bg-white border border-[#C1BEBC] rounded-lg shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="p-3 rounded-full bg-[#E8E7D5]">
                  <MessageSquare size={28} className="text-[#4DB33D]" />
                </div>
                <h3 className="font-medium text-lg text-center">How I can improve this product for you</h3>
                <p className="text-sm text-center text-gray-500">Share your ideas and feedback</p>
              </a>

              {/* Founder Support Button */}
              <div className="flex flex-col">
                <button
                  onClick={() => setShowFounderSupport(!showFounderSupport)}
                  className="flex flex-col items-center justify-center gap-3 p-6 bg-white border border-[#C1BEBC] rounded-lg shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="p-3 rounded-full bg-[#E8E7D5]">
                    <Users size={28} className="text-[#4DB33D]" />
                  </div>
                  <h3 className="font-medium text-lg text-center">I'm here for you—whether you need someone to brainstorm your startup ideas with or just someone to listen. You are not alone in this journey.</h3>
                  <p className="text-sm text-center text-gray-500">
                    I'm here to listen and help
                    {showFounderSupport ? <ChevronUp size={16} className="inline ml-1" /> : <ChevronDown size={16} className="inline ml-1" />}
                  </p>
                </button>

                {/* Collapsible support options */}
                {showFounderSupport && (
                  <div className="mt-3 flex flex-col gap-3 bg-white p-4 rounded-lg border border-[#C1BEBC] shadow-sm">
                    <a 
                      href="mailto:shonlee.ha@gmail.com?subject=Just%20want%20to%20talk%20mate"
                      className="flex items-center gap-2 px-4 py-3 rounded-md hover:bg-[#E8E7D5] transition-colors"
                    >
                      <Mail size={18} className="text-[#4DB33D]" />
                      <span>Email me directly</span>
                    </a>
                    <a 
                      href="https://calendar.app.google/fbdUFVUNwCxtfxCm6"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-3 rounded-md hover:bg-[#E8E7D5] transition-colors"
                    >
                      <Calendar size={18} className="text-[#4DB33D]" />
                      <span>Schedule a 30-min call</span>
                    </a>
                  </div>
                )}
              </div>

              {/* Community Access Button */}
              <a
                href="https://discord.gg/S8AYz7Ef5E"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-3 p-6 bg-white border border-[#C1BEBC] rounded-lg shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="p-3 rounded-full bg-[#E8E7D5]">
                  <ExternalLink size={28} className="text-[#4DB33D]" />
                </div>
                <h3 className="font-medium text-lg text-center">Access to our community</h3>
                <p className="text-sm text-center text-gray-500">Connect with other founders</p>
              </a>
            </div>
          </div>
        </main>
      </div>
      
      {/* Add Footer */}
      <Footer />

      {/* Greeting popup */}
      {showGreeting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center border border-[#C1BEBC]">
            <h2 className="text-2xl font-bold text-[#4DB33D] mb-4">Hey founder 👋</h2>
            <p className="mb-6 text-[#3F3E42]">{greetingMsg}</p>
            <button
              className="mt-2 bg-[#4DB33D] hover:bg-[#3FA037] text-white px-6 py-2 rounded-md font-semibold"
              onClick={() => setShowGreeting(false)}
            >
              Thank, I will try my best today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper debounce function
function debounce<F extends (...args: any[]) => any>(func: F, wait: number): (...args: Parameters<F>) => void {
  let timeout: NodeJS.Timeout;
  
  return function(...args: Parameters<F>): void {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
