// Create this utility file for bookmark operations

// Define the bookmark item structure
export interface BookmarkedCareer {
  slug: string;
  title: string;
  category?: string;
  addedAt: number; // timestamp for sorting
}

const STORAGE_KEY = 'career-bookmarks';
const MAX_BOOKMARKS = 10;

// Get all bookmarked careers
export function getBookmarks(): BookmarkedCareer[] {
  if (typeof window === 'undefined') return []; // SSR check
  
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  
  try {
    return JSON.parse(stored);
  } catch (e) {
    console.error('Failed to parse bookmarks:', e);
    return [];
  }
}

// Add a career to bookmarks
export function addBookmark(career: BookmarkedCareer): { success: boolean; message?: string } {
  const bookmarks = getBookmarks();
  
  // Check if already bookmarked
  if (bookmarks.some(b => b.slug === career.slug)) {
    return { success: false, message: 'Already in your bookmarks' };
  }
  
  // Check if limit reached
  if (bookmarks.length >= MAX_BOOKMARKS) {
    return { 
      success: false, 
      message: `You can bookmark a maximum of ${MAX_BOOKMARKS} careers` 
    };
  }
  
  // Add the new bookmark with timestamp
  const newBookmark = { 
    ...career,
    addedAt: Date.now() 
  };
  
  bookmarks.push(newBookmark);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  
  return { success: true };
}

// Remove a career from bookmarks
export function removeBookmark(slug: string): boolean {
  const bookmarks = getBookmarks();
  const filtered = bookmarks.filter(b => b.slug !== slug);
  
  if (filtered.length === bookmarks.length) {
    return false; // Nothing was removed
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

// Check if a career is bookmarked
export function isBookmarked(slug: string): boolean {
  return getBookmarks().some(b => b.slug === slug);
}

// Get the count of bookmarked careers
export function getBookmarkCount(): number {
  return getBookmarks().length;
}