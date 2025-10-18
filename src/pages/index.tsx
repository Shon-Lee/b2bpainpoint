// src/pages/Index.tsx
import React from "react";
import Head from "next/head";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HowWeDoItSection from "@/components/HWDISection";
import PreFeaturesHero from "@/components/PreFeaturesHero";
import FeaturesSection from "@/components/FeaturesSection";
import PricingSection from "@/components/PricingSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import FaqSection from "@/components/FaqSection";
import CtaSection from "@/components/CtaSection";
import Footer from "@/components/Footer";
import AboutUsSection from "@/components/About me";
import StatsSection from "@/components/StatsSection";
import { Dashboard } from "@/components/dashboard";

const Index = () => {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.b2bpainpoint.com";
  const title = "b2bPainPoint | Identify and solve real founder pain faster";
  const description =
    "Explore 16,000+ validated B2B startup ideas from 1,100 real job profiles across 22 industries. Stop guessing—build a startup that solves real business pain.";
  const ogImage = `${siteUrl.replace(/\/$/, "")}/og-image.png`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "b2bPainPoint",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl.replace(/\/$/, "")}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
    description,
  };

  return (
    // enable scroll-smooth globally
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content="founder pain point, b2b startup ideas, founder workflow, validated ideas, ready to build, hidden customer need, profession insights, customer discovery" />
        <meta name="robots" content="index,follow" />
        <link rel="canonical" href={siteUrl} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png" />
        <link rel="manifest" href="/favicon/site.webmanifest" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={siteUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:site_name" content="b2bPainPoint" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />
        <meta
          name="google-site-verification"
          content="oAOH3ALNn0ALG6uYTe3YD8t6Mv7YTLr9eFBk2n5FRyk"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>
      <div id="top" className="min-h-screen bg-saas-black text-white scroll-smooth">
        {/* Add the Navbar here at the top */}
        <Navbar />

        <main>
          {/* Hero */}
          <section id="hero">
            <HeroSection />
          </section>

          {/* How we do it */}
          <section id="how-we-do-it">
            <HowWeDoItSection />
          </section>

          {/* Stats */}
          <section id="stats">
            <StatsSection />
          </section>

          {/* Passbolt-style hero block above Features */}
          <section id="pre-features">
            <PreFeaturesHero />
          </section>

          {/* Features */}
          <section id="features">
            <FeaturesSection />
          </section>

          {/* About Us */}
          <section id="about">
            <AboutUsSection />
          </section>

          {/* Pricing */}
          <section id="pricing">
            <PricingSection />
          </section>

          {/* Testimonials */}
          <section id="testimonials">
            <TestimonialsSection />
          </section>

          {/* FAQ */}
          <section id="faq">
            <FaqSection />
          </section>

          {/* Book Demo / CTA */}
          <section id="book-demo">
            <CtaSection />
          </section>
        </main>

        {/* Add Footer here */}
        <Footer />
      </div>
    </>
  );
};

export default Index;
