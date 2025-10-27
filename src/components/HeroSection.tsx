import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const HeroSection = () => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <div className="absolute inset-0 bg-[#3F3E42]" />
      <div className="pointer-events-none absolute right-0 top-1/3 h-[600px] w-[600px] rounded-full bg-[#007C3D]/30 blur-[140px]" />
      <div className="pointer-events-none absolute right-1/4 bottom-0 h-[400px] w-[400px] rounded-full bg-[#3FA037]/20 blur-[160px]" />
      <div className="pointer-events-none absolute left-0 top-0 h-full w-1/2 bg-gradient-to-r from-[#2c2b2f] via-transparent to-transparent" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center gap-12 px-4 text-white sm:px-6 lg:flex-row lg:items-center lg:gap-16">
        <div className="relative z-10 flex w-full flex-1 flex-col items-center text-center lg:items-start lg:text-left">
          <div className="mb-5 inline-flex items-center rounded-full bg-[#C1BEBC] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#3F3E42] shadow-sm shadow-[#007C3D]/20">
            Evidence-based founder toolkit
          </div>
          <h1 className="text-4xl font-extrabold leading-tight md:text-5xl lg:text-6xl">
            <span className="relative inline-block">
              <span className="text-[#00A15C]">No more guessing</span>
              <span className="absolute left-0 -bottom-1 h-[3px] w-full rounded-full bg-[#00A15C] lg:animate-pulse" />
            </span>
            <br />
            what your users need
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Get instant access to <strong>validated customer problems</strong>, clear market-entry playbooks, and a private community of real founders so you can make confident product decisions and win your niche faster.
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-start">
            <Button
              asChild
              className="w-full rounded-md bg-[#007C3D] px-6 py-3 text-center font-medium text-white shadow-md shadow-[#007C3D]/30 hover:bg-[#3FA037] sm:w-auto"
            >
              <Link href="/dashboard">See the demo</Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => scrollToSection("features")}
              className="w-full border border-white/60 text-white shadow-sm hover:bg-white/10 sm:w-auto"
            >
              Explore the features
            </Button>
          </div>
          <p className="mt-4 text-sm text-white/80 sm:text-base">
            Lifetime access for{" "}
            <span className="font-semibold text-[#3FA037]">$39</span> — priced so real builders can get premium research without the premium price tag.
          </p>
        </div>

        <div className="relative w-full flex-1 max-w-xl sm:max-w-2xl lg:max-w-none">
          <div className="relative overflow-hidden rounded-xl shadow-2xl">
            <img
              src="/hero.webp"
              alt="Platform preview screenshot"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
