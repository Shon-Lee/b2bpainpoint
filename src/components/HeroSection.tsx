import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const HeroSection = () => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-[710px] flex items-center overflow-hidden">
      {/* Main background */}
      <div className="absolute inset-0 bg-[#3F3E42]" />

      {/* Blob highlights */}
      <div className="absolute right-0 top-1/3 w-[600px] h-[600px] bg-[#007C3D]/30 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute right-1/4 bottom-0 w-[400px] h-[400px] bg-[#3FA037]/20 blur-[160px] rounded-full pointer-events-none" />

      {/* Subtle gradient behind text column */}
      <div className="absolute left-0 top-0 w-1/2 h-full bg-gradient-to-r from-[#2c2b2f] via-transparent to-transparent pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 w-full flex flex-col lg:flex-row items-center gap-16">
        {/* Left Column */}
        <div className="flex-1 text-white relative z-10">
          <div className="inline-block mb-4 bg-[#C1BEBC] text-xs uppercase tracking-wide rounded-full px-3 py-1 text-[#3F3E42] shadow-sm shadow-[#007C3D]/20">
            ⚡ Evidence-based founder toolkit
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight">
            <span className="relative">
              <span className="text-[#00A15C]">No more guessing</span>
              {/* animated underline */}
              <span className="absolute left-0 -bottom-1 w-full h-[3px] bg-[#00A15C] rounded-full animate-pulse" />
            </span>
            <br />
            what your users need
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-white/80 max-w-lg">
            Get instant access to <strong>validated customer problems</strong>,
            clear market-entry playbooks, and a private community of real founders —
            so you can make confident product decisions and win your niche faster.
          </p>
          <div className="mt-8 flex gap-4">
            <Button
              asChild
              className="bg-[#007C3D] hover:bg-[#3FA037] text-white font-medium px-6 py-3 rounded-md shadow-md shadow-[#007C3D]/30"
            >
              <Link href="/dashboard">YOU SHOULD SEE MY DEMO, NOW!</Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => scrollToSection("features")}
              className="border border-white/60 text-white hover:bg-white/10 shadow-sm"
            >
              See Our Features
            </Button>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex-1">
          <div className="relative rounded-xl overflow-hidden shadow-2xl">
            {/* your PNG goes here */}
            <img
              src="/hero.webp"
              alt="Platform preview screenshot"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
