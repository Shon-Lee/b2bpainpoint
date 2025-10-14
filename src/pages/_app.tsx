// src/pages/_app.tsx
import { SessionProvider } from "next-auth/react";
import type { AppProps } from "next/app";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; // Updated import
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import '../index.css';
import '../styles/glassmorphism.css';

// Initialize QueryClient once
const queryClient = new QueryClient();

function MyApp({ 
  Component, 
  pageProps: { session, ...pageProps }
}: AppProps) {
  return (
    <SessionProvider session={session}>
      <PayPalScriptProvider 
        options={{ 
          clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID as string,
          currency: "USD",
          intent: "capture",
        }}
      >
        <Component {...pageProps} />
      </PayPalScriptProvider>
    </SessionProvider>
  );
}

export default MyApp;