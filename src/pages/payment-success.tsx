import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { Loader2, CheckCircle, Sparkles } from 'lucide-react';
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
      <div className="min-h-screen flex items-center justify-center bg-[#E8E7D5] text-[#3F3E42]">
        <Loader2 className="h-8 w-8 animate-spin text-[#4DB33D]" />
        <span className="ml-3 font-medium">Verifying your upgrade...</span>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#E8E7D5] py-12 px-4">
        <div className="max-w-4xl mx-auto bg-white/95 border border-[#C1BEBC] p-8 rounded-3xl shadow-xl text-center text-[#3F3E42]">
          <div className="flex justify-center mb-6">
            <CheckCircle size={64} className="text-[#4DB33D]" />
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold mb-4 text-[#2C2A2F]">Payment Successful!</h1>
          <p className="text-lg sm:text-xl leading-relaxed mb-6">
            Thank you for your purchase! Your account has been upgraded to{' '}
            <span className="font-semibold text-[#4DB33D]">
              {session?.user?.role === 'premium2' ? 'Premium Plus' : 'Basic Premium'}
            </span>.
          </p>

          <div className="mb-6 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#4DB33D] text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs sm:text-sm font-semibold tracking-wide uppercase">
              Lifetime Member Access Unlocked
            </span>
          </div>

          <p className="text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            You now have full access to curated founder dashboards, validated pain points, pricing playbooks, and go-to-market guidance.
            Dive in to turn your next idea into a launch-ready product.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-10">
            <button
              onClick={() => router.push('/official-dashboard')}
              className="px-6 py-3 bg-[#4DB33D] text-white rounded-lg hover:bg-[#3FA037] transition-colors shadow-sm"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => router.push('/search')}
              className="px-6 py-3 border border-[#4DB33D] text-[#4DB33D] rounded-lg hover:bg-[#F1F0E3] transition-colors shadow-sm"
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
