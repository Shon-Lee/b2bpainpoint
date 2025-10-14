import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { usePremiumGuard } from '@/hooks/use-premium-guard';
import { Loader2 } from "lucide-react";
import OfficialDashboard from '@/components/official dashboard';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function CareerDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { isPremium, isLoading } = usePremiumGuard('Career details');
  
  const [career, setCareer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    if (!id || !isPremium) return;
    
    const fetchCareer = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/career/${id}`);
        
        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
          setCareer(data.data);
        } else {
          setError(data.message || 'Failed to load career details');
        }
      } catch (err) {
        console.error('Error fetching career details:', err);
        setError('An error occurred while loading career details');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCareer();
  }, [id, isPremium]);
  
  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E8E7D5]">
        <Loader2 className="h-8 w-8 animate-spin text-[#3FA037]" />
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-[#E8E7D5]">
          <div className="bg-red-50 border-l-4 border-red-500 p-4 my-4 max-w-md">
            <h2 className="text-xl font-bold text-red-700 mb-2">Error</h2>
            <p className="text-red-700">{error}</p>
            <button 
              onClick={() => router.push('/search')}
              className="mt-4 px-4 py-2 bg-[#4DB33D] text-white rounded hover:bg-[#3FA037]"
            >
              Back to Search
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  // Wrap the OfficialDashboard with Navbar and Footer
  return (
    <>
      <Navbar />
      <OfficialDashboard slug={career.slug} />
      <Footer />
    </>
  );
}