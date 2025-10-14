import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useToast } from './use-toast';

export function usePremiumGuard(featureName = 'This feature') {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  
  const isPremium = 
    session?.user?.role === 'premium1' || 
    session?.user?.role === 'premium2' || 
    session?.user?.role === 'admin';
  
  const isLoading = status === 'loading';

  useEffect(() => {
    if (isLoading) return;
    
    if (!session) {
      // Not logged in
      router.replace(`/login?callbackUrl=${encodeURIComponent(router.asPath)}`);
      return;
    }
    
    if (!isPremium) {
      // Not premium user
      router.replace('/#pricing?message=premium-required');
      toast({
        title: "Premium Required",
        description: `${featureName} is only available with a premium subscription`,
        variant: "destructive",
      });
    }
  }, [session, status, isPremium, router, featureName, toast, isLoading]);
  
  return {
    isLoading,
    isPremium,
    session,
    user: session?.user
  };
}