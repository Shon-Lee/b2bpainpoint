import React from 'react';
import { useSession } from 'next-auth/react';
import { Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Dashboard } from '@/components/dashboard';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const isLoading = status === 'loading';
  
  // Define a demo slug for the dashboard component
  const demoSlug = "patient-representative"; // Use a default demo slug
  
  return (
    <div className="min-h-screen bg-[#E8E7D5]">
      <Navbar />
      
      {isLoading ? (
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#3FA037]" />
          <p className="ml-2">Loading...</p>
        </div>
      ) : (
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-6 text-[#001e2b]">Demo Dashboard</h1>
          
          {session ? (
            <p className="mb-8 text-[#3F3E42]">
              Welcome, {session.user?.name || 'User'}! This is a public demo dashboard that anyone can access.
            </p>
          ) : (
            <p className="mb-8 text-[#3F3E42]">
              Welcome to our demo dashboard! This is available to everyone without signing up.
              For full features, consider creating an account or upgrading to premium.
            </p>
          )}
          
          {/* Pass the required slug prop to the Dashboard component */}
          <Dashboard slug={demoSlug} />
        </div>
      )}
    </div>
  );
}