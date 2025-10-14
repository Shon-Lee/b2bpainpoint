import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { Loader2, CheckCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Only check once when the component mounts
    const checkUpgrade = async () => {
      if (status === 'authenticated') {
        setIsChecking(false);
      }
    };

    checkUpgrade();
  }, [status]);

  if (isChecking || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E8E7D5]">
        <Loader2 className="h-8 w-8 animate-spin text-[#3FA037]" />
        <span className="ml-2">Verifying your upgrade...</span>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#E8E7D5] py-12">
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow text-center">
          <div className="flex justify-center mb-6">
            <CheckCircle size={64} className="text-green-500" />
          </div>
          
          <h1 className="text-3xl font-bold mb-4">Payment Successful!</h1>
          <p className="text-xl mb-6">
            Thank you for your purchase! Your account has been upgraded to <span className="font-bold">{session?.user?.role === 'premium2' ? 'Premium Plus' : 'Basic Premium'}</span>.
          </p>
          
          <div className="mb-6 inline-block px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-500 text-white rounded-full">
            🏆 Lifetime Member
          </div>
          
          <div className="flex justify-center gap-4 mt-8">
            <button
              onClick={() => router.push('/official-dashboard')}
              className="px-6 py-3 bg-[#4DB33D] text-white rounded-md hover:bg-[#3FA037] transition-colors"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => router.push('/search')}
              className="px-6 py-3 border border-[#4DB33D] text-[#4DB33D] rounded-md hover:bg-[#E8E7D5] transition-colors"
            >
              Explore Premium Features
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}