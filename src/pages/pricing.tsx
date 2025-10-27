import Head from "next/head";
import Navbar from "@/components/Navbar";
import PricingSection from "@/components/PricingSection";
import CtaSection from "@/components/CtaSection";
import Footer from "@/components/Footer";

const PricingPage = () => {
  return (
    <>
      <Head>
        <title>b2bPainPoint | Pricing</title>
        <meta
          name="description"
          content="Unlock lifetime access to b2bPainPoint for just $39. Get real founder research, launch playbooks, and ongoing updates without recurring fees."
        />
        <link rel="canonical" href="https://www.b2bpainpoint.com/pricing" />
      </Head>
      <div className="min-h-screen bg-saas-black text-white">
        <Navbar />
        <main>
          <section className="bg-[#001e2b] px-6 py-16 text-center sm:py-20">
            <div className="mx-auto max-w-3xl space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#3FA037]">
                Lifetime Access
              </p>
              <h1 className="text-3xl font-extrabold sm:text-4xl md:text-5xl">
                All founder research for a single $39 payment
              </h1>
              <p className="text-base text-white/80 sm:text-lg">
                Skip recurring subscriptions. Pay once and get every playbook, update, and
                community drop so you can ship faster with confidence.
              </p>
            </div>
          </section>
          <PricingSection />
          <CtaSection />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default PricingPage;
