// src/components/TestimonialsSection.tsx
import React from "react";

type QuoteCard = {
  text: string;
  author?: string;
  role?: string;
  type?: "quote";
};

type StatCard = {
  type: "stat";
  stat: string;
  sub: string;
  tone?: "dark" | "light";
};

type Card = QuoteCard | StatCard;

const cards: Card[] = [
  // LEFT COLUMN
  { type: "stat", stat: "40+", sub: "hours saved / month", tone: "dark" },
  {
    text:
      "We stopped guessing user problems. The library gave us real pains and we shipped our MVP in weeks instead of months.",
    author: "Sarah Lin",
    role: "Founder, BrightHive",
  },
  {
    text:
      "Actionable market-entry notes and pricing hints meant fewer pivots, more traction. Worth it for the time saved alone.",
    author: "Maya Chen",
    role: "Growth Manager, Finley & Co.",
  },
  {
    text:
      "The community is actually helpful. No hustle-bro noise—just solid feedback that moved our product forward.",
    author: "Dev Patel",
    role: "Co-founder, Rafter",
  },

  // MIDDLE COLUMN
  {
    text:
      "The enterprise templates (SSO/MFA, warranty packets) helped us breeze through security reviews we used to avoid.",
    author: "Elena Cruz",
    role: "RevOps, Clearwave",
  },
  {
    text:
      "What used to take a morning of forum-hunting now happens in minutes. We focus on building, not collecting anecdotes.",
    author: "Hana Malik",
    role: "Growth Lead, BeamLogic",
  },

  // RIGHT COLUMN
  { type: "stat", stat: "28%", sub: "higher conversion after launch", tone: "light" },
  {
    text:
      "Before this, we were constantly behind on follow-ups. Now everything runs like clockwork and our conversion reflects it.",
    author: "Elena Cruz",
    role: "Revenue Ops",
  },
];

const Pill = () => (
  <div className="inline-flex items-center gap-2 rounded-full bg-[#E8E7D5] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#3F3E42]">
    <span className="inline-block h-2 w-2 rounded-full bg-[#007C3D]" />
    Testimonials
  </div>
);

const StatTile: React.FC<StatCard> = ({ stat, sub, tone = "dark" }) => {
  if (tone === "dark") {
    return (
      <div className="rounded-2xl p-8 text-white shadow-sm bg-[#3F3E42]">
        <div className="text-4xl md:text-5xl font-extrabold leading-none">{stat}</div>
        <div className="mt-2 text-sm md:text-base opacity-90">{sub}</div>
      </div>
    );
  }
  // light/soft-green gradient
  return (
    <div className="rounded-2xl p-8 text-[#001e2b] shadow-sm bg-gradient-to-br from-[#E8F5ED] via-[#D7F0E4] to-[#CBEAD9] border border-[#C1BEBC]/60">
      <div className="text-4xl md:text-5xl font-extrabold leading-none">{stat}</div>
      <div className="mt-2 text-sm md:text-base text-[#3F3E42]/90">{sub}</div>
    </div>
  );
};

const QuoteTile: React.FC<QuoteCard> = ({ text, author, role }) => (
  <div className="rounded-2xl bg-white border border-[#C1BEBC] shadow-sm p-8">
    <p className="text-[17px] md:text-lg text-[#001e2b] leading-relaxed">“{text}”</p>
    {(author || role) && (
      <div className="mt-6">
        {author && <div className="font-semibold text-[#001e2b]">{author}</div>}
        {role && <div className="text-sm text-[#3F3E42]/70">{role}</div>}
      </div>
    )}
  </div>
);

const TestimonialsSection: React.FC = () => {
  // split into 3 visually balanced columns like the reference
  const col1 = [cards[0], cards[1], cards[2]];
  const col2 = [cards[3], cards[4], cards[5]];
  const col3 = [cards[6], cards[7]];

  return (
    <section className="w-full py-16 md:py-20 bg-[#E8E7D5]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-8 md:mb-12">
          <Pill />
          <h2 className="mt-4 text-3xl md:text-5xl font-extrabold text-[#001e2b]">
            Loved by <span className="text-[#007C3D]">real builders</span> who actually ship
          </h2>
          <p className="mt-3 max-w-3xl text-[#3F3E42]/80">
            Proof that focusing on validated problems beats fairy tales. Here’s what founders and teams say after using
            the library, playbooks and templates.
          </p>
        </div>

        {/* 3-column responsive grid (becomes 1/2 cols on smaller screens) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Col 1 */}
          <div className="flex flex-col gap-6">
            {col1.map((c, i) =>
              c.type === "stat" ? <StatTile key={`c1-${i}`} {...c} /> : <QuoteTile key={`c1-${i}`} {...c} />
            )}
          </div>

          {/* Col 2 */}
          <div className="flex flex-col gap-6">
            {col2.map((c, i) =>
              c.type === "stat" ? <StatTile key={`c2-${i}`} {...c} /> : <QuoteTile key={`c2-${i}`} {...c} />
            )}
          </div>

          {/* Col 3 */}
          <div className="flex flex-col gap-6">
            {col3.map((c, i) =>
              c.type === "stat" ? <StatTile key={`c3-${i}`} {...c} /> : <QuoteTile key={`c3-${i}`} {...c} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
