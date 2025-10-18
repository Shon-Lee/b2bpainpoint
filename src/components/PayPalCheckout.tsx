import { useState } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { PayPalButtons } from '@paypal/react-paypal-js';

interface PayPalCheckoutProps {
  plan: string;
  price: string;
  onSuccess?: () => void;
  onCancel: () => void;
}

export default function PayPalCheckout({ plan, price, onSuccess, onCancel }: PayPalCheckoutProps) {
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();
  const [isProcessing, setIsProcessing] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <PayPalButtons
          style={{ layout: "vertical" }}
          createOrder={(data, actions) => {
            console.log('Creating PayPal order...');
            const customIdPayload = JSON.stringify({
              userId: session?.user?.id ?? null,
              planId: plan,
            });
            return actions.order.create({
              intent: "CAPTURE",
              purchase_units: [{
                reference_id: plan,
                custom_id: customIdPayload,
                description: `SaasLand ${plan === 'premium1' ? 'Basic' : 'Pro'} Plan`,
                amount: {
                  value: price,
                  currency_code: "USD"
                }
              }]
            });
          }}
          onApprove={async (data, actions) => {
            if (isProcessing) return;
            setIsProcessing(true);
            
            try {
              console.log('Payment approved, capturing...');
              const details = await actions.order.capture();
              
              console.log('Payment captured, updating role...');
              const response = await fetch('/api/upgrade-account', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderId: details.id,
                  plan,
                  paypalEmail: details.payer.email_address
                })
              });

              const result = await response.json();
              
              if (result.success) {
                console.log('Role updated successfully');
                // Update session with fresh role so middleware/navigation reflect premium access
                const resultRole = typeof result.user?.role === 'string' ? result.user.role : null;
                const nextRole = resultRole && ['premium1', 'premium2'].includes(resultRole)
                  ? resultRole
                  : plan;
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
                  console.error('Failed to refresh session after upgrade', err);
                }
                router.push('/payment-success');
              } else {
                throw new Error(result.message || 'Failed to upgrade account');
              }
            } catch (error) {
              console.error('Error:', error);
              alert('There was an error processing your upgrade. Please contact support.');
            } finally {
              setIsProcessing(false);
            }
          }}
          onError={(err) => {
            console.error('PayPal error:', err);
            alert('Payment error. Please try again.');
          }}
          onCancel={() => {
            console.log('Payment cancelled');
            onCancel?.();
          }}
        />
        
        <button 
          onClick={onCancel}
          className="w-full mt-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
