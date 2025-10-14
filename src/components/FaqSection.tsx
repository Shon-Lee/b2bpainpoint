// src/components/FaqSection.tsx
import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What do I actually get?",
    answer:
      "A living library of validated pains, launch playbooks, B2B templates (SSO/MFA, warranty packets, audits), founder cheat-notes, marketing one-pagers and a private community of builders. One payment, lifetime access.",
  },
  {
    question: "How is the data sourced?",
    answer:
      "Everything comes from public signals — job posts, forums, portfolios, professional discussions. Aggregated, cleaned and validated — no private scraping.",
  },
  {
    question: "Will you show me raw scores/metrics?",
    answer:
      "No dashboards full of scores — you just get the conclusions you can act on. If you need the methodology for your own due diligence, I’ll send a short overview.",
  },
  {
    question: "How often do you update it?",
    answer:
      "New domains, playbooks and templates are added continuously. Lifetime access means you always get the new drops — no upsells.",
  },
  {
    question: "Can my small team use it?",
    answer:
      "Yes. Your license covers your own company or solo work. For agencies or multi-seat teams, email me and we’ll sort a team license.",
  },
  {
    question: "Do you offer refunds?",
    answer:
      "No refunds once you’ve purchased. But to help you make up your mind, I offer a free demo call to walk through the library and answer your questions before you buy.",
  },
  {
    question: "Do you cover my industry?",
    answer:
      "Currently 22+ career domains (Architecture & Engineering, Healthcare, IT & Math, Education, Manufacturing, Transportation and more). If yours isn’t listed, tell me — priority requests often ship next.",
  },
  {
    question: "What’s the community like?",
    answer:
      "Invite-only, founder-first. No hustle-bro spam. Just real builders sharing feedback and progress.",
  },
];

const FaqSection: React.FC = () => {
  return (
    <section
      className="py-16 md:py-24 border-t"
      style={{ backgroundColor: "#E8E7D5", borderColor: "#C1BEBC" }}
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <div
            className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider"
            style={{ backgroundColor: "#C1BEBC", color: "#3F3E42" }}
          >
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: "#007C3D" }}
            />
            FAQ
          </div>

          <h2
            className="mt-4 text-3xl md:text-4xl font-extrabold"
            style={{ color: "#001e2b" }}
          >
            Frequently Asked Questions
          </h2>

          <p className="mt-3" style={{ color: "rgba(63,62,66,0.8)" }}>
            Quick answers about the library, updates, licensing and how it helps you ship a real B2B product faster.
          </p>
        </div>

        <div
          className="mx-auto rounded-2xl p-6 md:p-8 shadow-sm"
          style={{
            maxWidth: "860px",
            backgroundColor: "#ffffff",
            border: "1px solid #C1BEBC",
          }}
        >
          <Accordion type="single" collapsible className="space-y-2">
            {faqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="border-b last:border-b-0"
                style={{ borderColor: "#C1BEBC" }}
              >
                <AccordionTrigger
                  className="text-left py-4 font-semibold"
                  style={{
                    color: "#001e2b",
                  }}
                >
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent
                  className="pb-4"
                  style={{ color: "#001e2b" }}
                >
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
