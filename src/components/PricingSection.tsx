import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react"; // Replace useAuth import
import { useToast } from "@/hooks/use-toast";
import Script from "next/script";
import { Loader2 } from "lucide-react";
import PayPalCheckout from "./PayPalCheckout";
import { PayPalButtons } from "@paypal/react-paypal-js";

export default function PricingSection() {
  const router = useRouter();
  const { message } = router.query;
  const { data: session, update: updateSession } = useSession(); // Replace useAuth hook
  const { toast } = useToast();
  
  const [paypalLoaded, setPaypalLoaded] = useState(false);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  const [showPayPalButtons, setShowPayPalButtons] = useState(false);
  const [showPayPal, setShowPayPal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [selectedPrice, setSelectedPrice] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Handle purchase click
  const handlePurchase = (planId: string) => {
    if (!session?.user) {
      // Store selected plan in localStorage to redirect after login
      localStorage.setItem('selectedPlan', planId);
      toast({
        title: "Login Required",
        description: "Please login or create an account first",
        variant: "default",
      });
      router.push('/login?redirect=/#pricing');
      return;
    }
    
    // Initialize PayPal for the selected plan
    initializePayPalButton(planId);
  };

  // Initialize PayPal buttons for the selected plan
  const initializePayPalButton = (planId: string) => {
    if (!paypalLoaded || !session?.user) return;
    
    setProcessingPlan(planId);
    
    const planDetails = {
      premium1: {
        name: "Founder's Choice",
        price: 39,
      },
      premium2: {
        name: 'Pro Air Max',
        price: 99,
      }
    };
    
    const selectedPlan = planId === 'premium1' ? planDetails.premium1 : planDetails.premium2;
    
    // Clear any existing PayPal buttons
    const container = document.getElementById(`paypal-button-${planId}`);
    if (container) {
      container.innerHTML = '';
    
      // @ts-ignore - PayPal object is loaded via script
      window.paypal.Buttons({
        createOrder: (data: any, actions: any) => {
          const customIdPayload = JSON.stringify({
            userId: session?.user?.id ?? null,
            planId,
          });

          return actions.order.create({
            purchase_units: [
              {
                reference_id: planId,
                custom_id: customIdPayload,
                description: `${selectedPlan.name} - Lifetime Access`,
                amount: {
                  currency_code: 'USD',
                  value: selectedPlan.price.toString(),
                },
              },
            ],
          });
        },
        onApprove: async (data: any, actions: any) => {
          try {
            // Get order details
            const details = await actions.order.capture();
            
            // Update subscription on your server
            const response = await fetch('/api/subscriptions/activate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: session.user.id,  // Use session.user.id instead of user.id
                planId: planId,
                orderId: data.orderID,
                paymentDetails: details,
              }),
            });
            
            const result = await response.json();
            if (!response.ok || !result?.success) {
              throw new Error(result?.message || 'Failed to activate subscription');
            }
            
            try {
              if (session?.user?.id) {
                await updateSession({
                  user: { ...session.user, role: planId },
                });
              } else {
                await updateSession();
              }
              console.log('Session updated with new role', planId);
            } catch (err) {
              console.error('Failed to refresh session after activate', err);
            }
            
            toast({
              title: "Payment Successful!",
              description: `You now have access to ${selectedPlan.name}`,
              variant: "default",
            });
            
            // Redirect to dashboard
            router.push('/dashboard');
          } catch (error) {
            console.error('Payment processing error:', error);
            toast({
              title: "Payment Error",
              description: "There was an issue processing your payment. Please try again.",
              variant: "destructive",
            });
          } finally {
            setProcessingPlan(null);
          }
        },
        onCancel: () => {
          setProcessingPlan(null);
        },
        onError: (err: any) => {
          console.error('PayPal error:', err);
          toast({
            title: "Payment Error",
            description: "PayPal encountered an error. Please try again.",
            variant: "destructive",
          });
          setProcessingPlan(null);
        }
      }).render(`#paypal-button-${planId}`);
    }
  };

  // Add this to your pricing component where the Buy button is
  const handleUpgradeClick = async (plan: string) => {
    if (!session) {
      // Redirect to login if not logged in
      router.push('/login?callbackUrl=/pricing');
      return;
    }

    try {
      setLoading(true);
      console.log(`Initiating PayPal checkout for plan: ${plan}`);
      
      // Save plan selection to localStorage so we can retrieve it later
      localStorage.setItem('selectedPlan', plan);
      
      // Show PayPal button or redirect to checkout page
      setShowPayPalButtons(true);
      setSelectedPlan(plan);
      
    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Error",
        description: "There was a problem initiating your payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Inside your component, add this function
  const handleBuyClick = (plan: string, price: string) => {
    console.log(`Buy button clicked for plan: ${plan}, price: ${price}`);
    
    // Check if user is logged in
    if (!session) {
      console.log("User not logged in, redirecting to login page");
      router.push('/login?callbackUrl=/pricing');
      return;
    }
    
    // Set the selected plan and price
    setSelectedPlan(plan);
    setSelectedPrice(price);
    
    // Show PayPal checkout
    setShowPayPal(true);
    console.log("PayPal checkout should now be visible");
  };

  useEffect(() => {
    if (message === 'premium-required') {
      toast({
        title: "Premium Access Required",
        description: "This content is only available with a premium subscription",
        variant: "default",
      });
      
      // Scroll to the pricing section
      const pricingSection = document.getElementById('pricing');
      if (pricingSection) {
        pricingSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [message, toast]);
  
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="py-20 md:py-28 bg-[#3F3E42]"
    >
      {/* Load PayPal SDK */}
      <Script
        src={`https://www.paypal.com/sdk/js?client-id=${process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID}&currency=USD`}
        onLoad={() => setPaypalLoaded(true)}
      />
      
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading card */}
        <div className="mb-14">
          <div className="relative rounded-3xl bg-[#E8E7D5] ring-1 ring-[#C1BEBC] shadow-[0_8px_30px_rgba(0,0,0,0.06)] px-6 py-10 md:px-12 md:py-12">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-4 inline-flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide bg-[#C1BEBC] text-[#001e2b]">Pricing</span>
                <span className="px-2 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide bg-[#3FA037]/10 text-[#3FA037] ring-1 ring-[#3FA037]/30">Lifetime</span>
              </div>
              <h2 id="pricing-heading" className="text-[34px] md:text-5xl font-extrabold tracking-tight text-[#001e2b]">
                Plan for every budget
              </h2>
              <p className="mt-4 text-[15px] md:text-lg leading-relaxed text-[#001e2b]/70">
                Powerful resources to help founders move faster and build smarter.
              </p>
            </div>
            <span className="pointer-events-none absolute -top-4 -left-4 h-20 w-20 rounded-full bg-[#3FA037]/10 blur-2xl" />
            <span className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-[#007C3D]/10 blur-2xl" />
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {/* Pro Air Max (simple glass) */}
          <div className="md:col-span-1">
            <div className="relative h-full rounded-2xl overflow-hidden border border-white/30 shadow-2xl glass p-6 md:p-8">
              <div
                className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/40 via-white/10 to-transparent animate-[pulse_3s_ease-in-out_infinite] pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative">
                <h3 className="header-glass text-xl md:text-2xl font-semibold text-white">Pro Air Max</h3>
                <p className="mt-3 text-white/90">
                  Dare to go over the top – Pro Air Max is our "Break the Mold" edition, for those who want spectacle and excess.
                  <br />
                  <span className="block mt-2 text-xs text-[#3FA037] font-medium">
                    Seriously though, Founder's Choice has everything. This plan only adds flashier visuals if I ever feel like it.
                  </span>
                </p>

                <div className="mt-6 mb-6 flex items-baseline gap-2">
                  <strong className="text-4xl font-bold text-white">$99</strong>
                  <span className="text-white/70">one-time payment, lifetime access</span>
                </div>

                <ul className="mt-4 space-y-2">
                  <li className="flex items-start gap-3 text-white/90">
                    <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/30 ring-1 ring-white/30">
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-white">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-7.25 7.25a1 1 0 01-1.414 0l-3-3a1 1 0 111.414-1.414l2.293 2.293 6.543-6.543a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <span>Everything in Founder's Choice</span>
                  </li>
                  <li className="flex items-start gap-3 text-white/90">
                    <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/30 ring-1 ring-white/30">
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-white">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-7.25 7.25a1 1 0 01-1.414 0l-3-3a1 1 0 111.414-1.414l2.293 2.293 6.543-6.543a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <span>Liquid Glass header</span>
                  </li>
                </ul>

                <div className="mt-6">
                  {processingPlan === 'premium2' ? (
                    <div className="flex flex-col space-y-4">
                      <div className="flex justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-[#3FA037]" />
                      </div>
                      <div id="paypal-button-premium2" className="w-full"></div>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleBuyClick('premium2', '99.99')}
                      className="inline-flex w-full items-center justify-center rounded-xl bg-white/20 px-5 py-2.5 text-white ring-1 ring-white/30 backdrop-blur-md transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white sm:w-auto"
                    >
                      <span className="relative z-10">Get Pro Air Max</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Founder's Choice */}
          <div className="md:col-span-2">
            <div className="relative h-full rounded-2xl p-6 md:p-8 bg-gradient-to-br from-[#E8E7D5] to-[#C1BEBC] ring-1 ring-[#C1BEBC] shadow-[0_10px_40px_rgba(0,0,0,0.10)]">
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/70 via-transparent to-transparent" />
              <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <div className="mb-3 inline-flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-[#3FA037] text-white">
                      Recommended
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-[#001e2b] mb-3">
                    Founder's Choice
                  </h3>
                  <p className="text-[#001e2b]/90 md:text-lg leading-relaxed">
                    One-time payment. Access to all features and future updates.
                  </p>
                  <p className="mt-3 text-sm italic text-[#001e2b]/85 bg-[#3FA037]/8 ring-1 ring-[#3FA037]/20 rounded-lg px-3 py-2 max-w-[48ch]">
                    Thank you for choosing me as your partner. Starting up is hard and I will try my best to help you visualize your vision.
                  </p>

                  <div className="mt-6 mb-6 flex items-baseline gap-2">
                    <strong className="text-4xl md:text-5xl font-extrabold text-[#001e2b]">$39</strong>
                    <span className="text-[#001e2b]/80">one-time payment, lifetime access</span>
                  </div>

                  <div>
                    {processingPlan === 'premium1' ? (
                      <div className="flex flex-col space-y-4">
                        <div className="flex justify-start">
                          <Loader2 className="h-6 w-6 animate-spin text-[#3FA037]" />
                        </div>
                        <div id="paypal-button-premium1" className="w-full max-w-xs"></div>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleBuyClick('premium1', '39.99')}
                        className="inline-flex w-full items-center justify-center rounded-xl bg-[#007C3D] px-5 py-2.5 text-white ring-1 ring-[#007C3D] transition hover:bg-[#3FA037] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#3FA037] sm:w-auto"
                      >
                        Buy Now
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold tracking-wider uppercase text-[#001e2b] mb-3">Features</h4>
                  <ul className="space-y-3">
                    {[
                      "All features unlocked",
                      "Future updates included",
                      "Customer Research (Customer analysis, hidden needs, pain points)",
                      "Market Entry (Minimum requirements to enter the market, Business Model, Pricing Suggestion)",
                      "Founder Insights",
                      "Marketing Plan (step-by-step)",
                      "Founder Community (authentic community for founders, made by founders, for founders)",
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-3">
                        <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3FA037]/10 ring-1 ring-[#3FA037]/40">
                          <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-[#3FA037]">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-7.25 7.25a1 1 0 01-1.414 0l-3-3a1 1 0 111.414-1.414l2.293 2.293 6.543-6.543a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </span>
                        <span className="text-[#001e2b]/90">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PayPal Buttons (for upgrade) */}
        {showPayPalButtons && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
              <h3 className="text-xl font-bold mb-4">Complete Your Purchase</h3>
              <p className="mb-6">You've selected the {selectedPlan === 'premium1' ? 'Basic Premium' : 'Premium Plus'} plan</p>
              
              <PayPalButtons
                createOrder={(data, actions) => {
                  // Get the amount based on the plan
                  const amount = selectedPlan === 'premium1' ? '39.99' : '99.99';
                  const customIdPayload = JSON.stringify({
                    userId: session?.user?.id ?? null,
                    planId: selectedPlan || undefined,
                  });

                  return actions.order.create({
                    intent: "CAPTURE", // Add this line to fix the TypeScript error
                    purchase_units: [
                      {
                        reference_id: selectedPlan || undefined,
                        custom_id: customIdPayload,
                        description: `SaasLand ${selectedPlan === 'premium1' ? 'Basic Premium' : 'Premium Plus'} Plan`,
                        amount: {
                          value: amount,
                          currency_code: 'USD'
                        }
                      }
                    ],
                    application_context: {
                      shipping_preference: 'NO_SHIPPING'
                    }
                  });
                }}
                onApprove={async (data, actions) => {
                  try {
                    // Capture the funds from the transaction
                    const details = await actions.order.capture();
                    console.log("Payment completed successfully!", details);
                    
                    // Call your API to update the user's subscription
                    const response = await fetch('/api/upgrade-account', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        orderId: details.id,
                        plan: selectedPlan,
                        paypalEmail: details.payer.email_address,
                      }),
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                      const resultRole = typeof result.user?.role === 'string' ? result.user.role : null;
                      const nextRole =
                        resultRole && ['premium1', 'premium2'].includes(resultRole)
                          ? resultRole
                          : selectedPlan;
                      try {
                        if (session?.user?.id) {
                          await updateSession({
                            user: { ...session.user, role: nextRole },
                          });
                        } else {
                          await updateSession();
                        }
                        console.log('Session updated with new role', nextRole);
                      } catch (err) {
                        console.error('Failed to refresh session after inline upgrade', err);
                      }
                      // Success! Redirect or show success message
                      router.push('/payment-success');
                    } else {
                      throw new Error(result.message || 'Failed to update subscription');
                    }
                  } catch (error) {
                    console.error("Error processing payment:", error);
                    toast({
                      title: "Payment Error",
                      description: "There was an error processing your payment. Our team has been notified.",
                      variant: "destructive",
                    });
                  }
                }}
                onError={(err) => {
                  console.error("PayPal error:", err);
                  toast({
                    title: "Payment Error",
                    description: "There was an error with PayPal. Please try again later.",
                    variant: "destructive",
                  });
                }}
              />
              
              <button 
                onClick={() => setShowPayPalButtons(false)}
                className="w-full mt-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* PayPal Checkout Component */}
        {showPayPal && (
          <PayPalCheckout 
            plan={selectedPlan}
            price={selectedPrice}
            onSuccess={() => {
              console.log('Payment successful, redirecting...');
              router.push('/payment-success');
            }}
            onCancel={() => {
              console.log('Payment cancelled');
              setShowPayPal(false);
            }}
          />
        )}
      </div>
    </section>
  );
}
