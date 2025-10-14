// src/components/HWDISection.tsx
import React from "react";

const HowWeDoItSection: React.FC = () => {
  const steps = [
    {
      n: 1,
      title: "Scrape public career data",
      desc:
        "We collect publicly available signals for each career domain — roles, profiles, discussions, job specs, portfolios, and forums.",
    },
    {
      n: 2,
      title: "Analyze with NLP & heuristics",
      desc:
        "We process text with NLP and custom scoring to extract workflows, behaviors, pains, goals, and sentiment from professionals.",
    },
    {
      n: 3,
      title: "Validate insights with metrics",
      desc:
        "We quantify signal quality using Pain Frequency, Severity Index, Opportunity Gap Score, and Sentiment–Pain Correction.",
    },
    {
      n: 4,
      title: "Make an action plan",
      desc:
        "We translate validated insights into founder-ready actions — positioning, messaging, pricing hints, and first MVP moves.",
    },
  ];

  return (
    <section id="how-it-works" className="section howitworks__v1 bg-[#E8E7D5] text-[#3F3E42] py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-10 text-center max-w-3xl mx-auto">
          <span className="inline-block uppercase tracking-wide text-xs font-semibold mb-3 px-2.5 py-1 rounded-full bg-[#C1BEBC] text-[#3F3E42]">
            How it works
          </span>
          <h2 className="text-3xl md:text-4xl font-bold">How It Works</h2>
          <p className="mt-3 text-base md:text-lg text-[#3F3E42]/80">
            Our pipeline surfaces real, validated problems and turns them into founder-ready action.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {steps.map((s, i) => {
            const isEven = i % 2 === 1;
            const isLast = i === steps.length - 1;
            return (
              <div
                key={s.n}
                className={[
                  "relative h-full rounded-2xl bg-white shadow-sm ring-1 ring-[#C1BEBC]/70",
                  "px-6 py-8 flex flex-col justify-start text-center",
                  "transition-transform duration-200 hover:-translate-y-0.5",
                ].join(" ")}
              >
                {/* Connector arches on large screens (subtle) */}
                {!isLast && (
                  <svg
                    aria-hidden="true"
                    className="hidden lg:block absolute top-10 right-[-22px] w-[44px] h-[44px] text-[#C1BEBC]"
                    viewBox="0 0 44 44"
                    fill="none"
                  >
                    <path
                      d="M2 42 C12 10, 32 10, 42 42"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeDasharray="4 6"
                      strokeLinecap="round"
                    />
                  </svg>
                )}

                {/* Step number */}
                <span
                  className={[
                    "step-number mx-auto mb-5 inline-flex items-center justify-center",
                    "rounded-full w-12 h-12 text-white font-bold",
                    "bg-[#007C3D]", // American Green
                    "ring-1 ring-[#007C3D]",
                  ].join(" ")}
                >
                  {s.n}
                </span>

                {/* Title */}
                <h3 className="text-lg font-semibold mb-3 px-2">{s.title}</h3>

                {/* Body */}
                <p className="text-sm md:text-base text-[#3F3E42]/80">{s.desc}</p>

                {/* Accent underline on hover (Wageningen Green) */}
                <span className="mt-6 mx-auto block h-[2px] w-10 bg-transparent transition-colors duration-200 group-hover:bg-[#3FA037]" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowWeDoItSection;
