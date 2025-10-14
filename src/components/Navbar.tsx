// src/components/Navbar.tsx
"use client"; // Add this at the top to mark as client component

import React, { useState, useEffect } from "react";
import { Menu, X, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSession, signOut } from "next-auth/react";
import { useToast } from "@/hooks/use-toast";

// Define navigation items - all visible to everyone
const navItems = [
  { label: "About", id: "about" }, // About me section
  { label: "Features", id: "features" }, // Features section
  { label: "Demo", id: "dashboard-link" }, // Demo accessible to everyone without login
  { label: "Pricing", id: "pricing" }, // Pricing section
  { label: "FAQ", id: "faq" }, // FAQ section
  { label: "Official Dashboard", id: "official-dashboard-link" }, // Visible to all but requires premium
];

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  
  // Check if user has premium access
  const isPremiumUser = 
    session?.user?.role === 'premium1' || 
    session?.user?.role === 'premium2' || 
    session?.user?.role === 'admin';

  // Wait until component is mounted to avoid hydration issues
  useEffect(() => {
    setMounted(true);
  }, []);

  const closeMobile = () => setIsOpen(false);

  const handleNavClick = (id: string) => {
    if (id === "dashboard-link") {
      // Demo is accessible to EVERYONE - no login required
      router.push("/dashboard");
      return;
    }
    
    if (id === "official-dashboard-link") {
      // For Official Dashboard, check premium status
      if (!session) {
        // Not logged in - direct to login
        router.push(`/login?callbackUrl=${encodeURIComponent('/search')}`);
        toast({
          title: "Login Required",
          description: "Please sign in to access the dashboard",
          variant: "default",
        });
        return;
      } else if (!isPremiumUser) {
        // Logged in but not premium - direct to pricing
        router.push("/#pricing?message=premium-required");
        toast({
          title: "Premium Required",
          description: "Official Dashboard requires a premium subscription",
          variant: "default",
        });
        return;
      } else {
        // Premium user - proceed to dashboard
        router.push("/search");
        return;
      }
    }

    // For other links, scroll to section
    const runScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    if (router.pathname !== "/") {
      router.push("/").then(() => {
        setTimeout(runScroll, 100);
      });
    } else {
      runScroll();
    }
  };

  // optional: lock body scroll when mobile menu open
  useEffect(() => {
    if (mounted) {
      document.body.style.overflow = isOpen ? "hidden" : "";
    }
    return () => { 
      document.body.style.overflow = ""; 
    };
  }, [isOpen, mounted]);

  return (
    <nav className="bg-[#C1BEBC] sticky top-0 z-50 border-b border-[#A8A6A3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <button
            onClick={() => handleNavClick("top")}
            className="flex items-center space-x-2"
            aria-label="Go to top"
          >
            <img
              src="/favicon/favicon.ico"
              alt="b2bPainPoint logo"
              className="h-6 w-6"
            />
            <span className="text-xl md:text-2xl font-extrabold text-[#001e2b]">
              b2bPainPoint
            </span>
          </button>

          {/* Desktop menu */}
          <div className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`text-sm font-medium flex items-center gap-1
                  ${item.id === "official-dashboard-link" && !isPremiumUser 
                    ? "text-[#001e2b] hover:text-[#007C3D] opacity-80" 
                    : "text-[#001e2b] hover:text-[#007C3D]"}
                  transition-colors`}
              >
                {item.label}
                {item.id === "official-dashboard-link" && !isPremiumUser && (
                  <Lock className="h-3 w-3" />
                )}
              </button>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Show different buttons based on authentication state */}
            {session ? (
              // User is logged in
              <Link
                href="/profile"
                className="px-4 py-2 text-sm font-semibold border border-[#007C3D] rounded-md text-[#007C3D] hover:bg-[#007C3D] hover:text-white transition"
              >
                My Profile
              </Link>
            ) : (
              // User is not logged in
              <Link
                href="/dashboard"
                className="px-4 py-2 text-sm font-semibold border border-[#007C3D] rounded-md text-[#007C3D] hover:bg-[#007C3D] hover:text-white transition"
              >
                See demo
              </Link>
            )}
            
            {/* Login/Logout button */}
            {session ? (
              <button
                onClick={() => void signOut({ callbackUrl: "/" })}
                className="px-4 py-2 text-sm font-semibold bg-[#001e2b] text-white rounded-md hover:bg-[#3F3E42] transition"
              >
                Log out
              </button>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-semibold bg-[#001e2b] text-white rounded-md hover:bg-[#3F3E42] transition"
              >
                Log in
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen((v) => !v)}
              className="inline-flex items-center justify-center p-2 rounded-md text-[#001e2b]"
              aria-label="Toggle menu"
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
            >
              {mounted && (isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />)}
              {!mounted && <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu - only render on client side */}
      {mounted && isOpen && (
        <div id="mobile-menu" className="md:hidden bg-[#C1BEBC]">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  handleNavClick(item.id);
                  closeMobile();
                }}
                className={`w-full text-left px-3 py-2 text-base font-medium flex items-center
                  ${item.id === "official-dashboard-link" && !isPremiumUser 
                    ? "text-[#001e2b] hover:text-[#007C3D] opacity-80" 
                    : "text-[#001e2b] hover:text-[#007C3D]"}`}
              >
                {item.label}
                {item.id === "official-dashboard-link" && !isPremiumUser && (
                  <Lock className="h-3 w-3 ml-1" />
                )}
              </button>
            ))}
            
            <div className="mt-4 px-3 py-2 space-y-2">
              {/* Show different buttons based on authentication state */}
              {session ? (
                <Link
                  href="/profile"
                  className="block w-full px-4 py-2 text-center text-sm font-semibold border border-[#007C3D] rounded-md text-[#007C3D] hover:bg-[#007C3D] hover:text-white transition"
                  onClick={closeMobile}
                >
                  My Profile
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className="block w-full px-4 py-2 text-sm font-semibold border border-[#007C3D] rounded-md text-[#007C3D] hover:bg-[#007C3D] hover:text-white transition"
                  onClick={closeMobile}
                >
                  See demo
                </Link>
              )}
              
              {/* Login/Logout button */}
              {session ? (
                <button
                  onClick={() => {
                    void signOut({ callbackUrl: "/" });
                    closeMobile();
                  }}
                  className="block w-full px-4 py-2 text-center text-sm font-semibold bg-[#001e2b] text-white rounded-md hover:bg-[#3F3E42] transition"
                >
                  Log out
                </button>
              ) : (
                <Link
                  href="/login"
                  className="block w-full px-4 py-2 text-center text-sm font-semibold bg-[#001e2b] text-white rounded-md hover:bg-[#3F3E42] transition"
                  onClick={closeMobile}
                >
                  Log in
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
