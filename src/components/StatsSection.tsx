// src/components/DomainsAndStats.tsx
import React from "react";
import CountUp from "react-countup";

const DOMAINS = [
  "Architecture and Engineering",
  "Arts and Entertainment",
  "Building and Grounds Maintenance",
  "Business and Finance",
  "Community and Social Services",
  "Information Technology and Mathematics",
  "Construction",
  "Education and Training",
  "Agriculture and Natural Resources",
  "Hospitality and Food Services",
  "Healthcare",
  "Maintenance and Repair",
  "Legal",
  "Science and Research",
  "Management",
  "Military",
  "Administrative Support",
  "Personal Services",
  "Manufacturing and Production",
  "Public Safety",
  "Sales",
  "Transportation and Logistics",
];

const DomainsAndStats: React.FC = () => {
  return (
    <section className="bg-[#E8E7D5] text-[#001E2B] py-10">
      <div className="mx-auto w-full max-w-7xl px-4">
        {/* Heading */}
        <h3 className="text-center text-base font-semibold tracking-wide text-[#3F3E42]">
          Covered Career Domains ({DOMAINS.length})
        </h3>

        {/* Centered, compact domain pills */}
        <ul
          className="
            mx-auto mt-5 grid max-w-6xl
            grid-cols-1 gap-3
            sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4
          "
          aria-label="List of supported career domains"
        >
          {DOMAINS.map((d) => (
            <li
              key={d}
              className="
                flex items-center gap-2 rounded-xl bg-white
                border border-[#C1BEBC]/80 px-3 py-2.5
                shadow-sm
                hover:border-[#3FA037]/50 hover:shadow
                transition
              "
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: "#007C3D" }}
                aria-hidden
              />
              <span className="text-[15px] leading-snug text-[#3F3E42]">{d}</span>
            </li>
          ))}
        </ul>

        {/* Stats — smaller & consistent with background */}
        <div className="mt-8 grid grid-cols-1 gap-6 rounded-xl border border-[#C1BEBC] bg-[#E8E7D5] p-5 md:grid-cols-3">
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-extrabold text-[#007C3D]">
              <CountUp end={22} duration={2} />+
            </div>
            <p className="mt-1 text-sm md:text-base text-[#3F3E42]">
              Career Domains Analysed
            </p>
          </div>

          <div className="text-center">
            <div className="text-3xl md:text-4xl font-extrabold text-[#007C3D]">
              <CountUp end={1110} duration={2} separator="," />+
            </div>
            <p className="mt-1 text-sm md:text-base text-[#3F3E42]">
              Job Profiles Studied
            </p>
          </div>

          <div className="text-center">
            <div className="text-3xl md:text-4xl font-extrabold text-[#007C3D]">
              <CountUp end={16650} duration={2.5} separator="," />+
            </div>
            <p className="mt-1 text-sm md:text-base text-[#3F3E42]">
              Validated Startup Ideas
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DomainsAndStats;
