// src/components/FeaturesIntro.tsx
import React from "react";

const FeaturesIntro: React.FC = () => {
  return (
<section className="bg-[#2B2B2B] text-white py-20">
  <div className="max-w-6xl mx-auto px-6 text-center md:text-left">
    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#3B3B3B] text-xs tracking-wide uppercase">
      <span className="w-2 h-2 rounded-full bg-[#00A94F] mr-2"></span>
      Features
    </span>
    <h2 className="mt-4 text-4xl md:text-5xl font-extrabold leading-tight">
      What you actually <span className="text-[#00A94F]">get</span> — not fairy tales
    </h2>
    <p className="mt-4 max-w-3xl text-base md:text-lg text-white/80">
      A practical bundle of validated pains, launch playbooks, buyer-ready templates and a no-BS community — 
      everything you need to ship and sell a real B2B product faster.
    </p>
  </div>
</section>

  );
};

export default FeaturesIntro;
