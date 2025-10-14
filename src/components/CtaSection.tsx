import React from "react";
import { useRouter } from "next/router";

const CtaSection = () => {
  const router = useRouter();

  return (
    <section
      id="cta"
      className="w-full py-24 px-2 md:px-0 bg-[#F3F1E7] relative overflow-hidden"
    >
      {/* Subtle grid background */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden
        style={{
          backgroundImage:
            'linear-gradient(0deg, rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center justify-center text-center">
        {/* Icon badge */}
        <div className="mb-8">
          <span className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#007C3D] text-white text-2xl font-bold">
            ✓
          </span>
        </div>

        {/* Headline */}
        <h2 className="text-4xl md:text-5xl font-extrabold text-[#0F1C1A] mb-6 leading-tight tracking-tight">
          Ready to build with <span className="text-[#007C3D]">real insight</span>?
        </h2>

        {/* Subtext */}
        <p className="text-lg text-[#3F3E42] mb-10 max-w-xl mx-auto">
          Stop guessing. Get validated problems, clear entry playbooks, and a community of real founders to help you launch with confidence.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* See Pricing */}
          <button
            onClick={() =>
              document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })
            }
            className="px-7 py-3 font-semibold rounded-md bg-[#007C3D] hover:bg-[#3FA037] text-white transition-colors"
          >
            See Pricing
          </button>

          {/* Book a Demo */}
          <button
            onClick={() => router.push("/dashboard")}
            className="
              px-7 py-3 font-semibold rounded-md 
              bg-transparent border-2 border-[#007C3D] 
              text-[#007C3D] 
              hover:bg-[#007C3D] hover:text-white 
              transition-colors
            "
          >
            See the Demo
          </button>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
