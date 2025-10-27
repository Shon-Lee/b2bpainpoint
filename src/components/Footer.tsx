// src/components/Footer.tsx
import React from "react";

const Footer: React.FC = () => {
  const year = new Date().getFullYear();

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="border-t border-gray-800 bg-saas-black pb-8 pt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <button
              onClick={() => go("top")}
              className="mb-4 inline-block text-left focus:outline-none"
              aria-label="b2bPainPoint back to top"
            >
              <span className="bg-gradient-to-r from-[#007C3D] to-[#3FA037] bg-clip-text text-2xl font-black tracking-tight text-transparent">
                b2bPainPoint
              </span>
            </button>
            <p className="mb-4 max-w-xs text-gray-400">
              Validated customer problems, clear entry playbooks, and a real founder community. Build a B2B product without guessing.
            </p>
            <div className="text-gray-400">
              <a
                href="mailto:shonlee.ha@gmail.com"
                className="transition-colors hover:text-[#3FA037]"
              >
                shonlee.ha@gmail.com
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Product</h3>
            <ul className="space-y-3 text-gray-400">
              <li>
                <button onClick={() => go("features")} className="hover:text-[#3FA037]">
                  Features
                </button>
              </li>
              <li>
                <button onClick={() => go("pricing")} className="hover:text-[#3FA037]">
                  Pricing
                </button>
              </li>
              <li>
                <button onClick={() => go("testimonials")} className="hover:text-[#3FA037]">
                  Testimonials
                </button>
              </li>
              <li>
                <button onClick={() => go("faq")} className="hover:text-[#3FA037]">
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Company</h3>
            <ul className="space-y-3 text-gray-400">
              <li>
                <button onClick={() => go("about")} className="hover:text-[#3FA037]">
                  About
                </button>
              </li>
              <li>
                <button onClick={() => go("book-demo")} className="hover:text-[#3FA037]">
                  Book a Demo
                </button>
              </li>
              <li>
                <a href="mailto:shonlee.ha@gmail.com" className="hover:text-[#3FA037]">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Legal</h3>
            <ul className="space-y-3 text-gray-400">
              <li>
                <a href="/privacy-policy" className="hover:text-[#3FA037]">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms-of-service" className="hover:text-[#3FA037]">
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                <a href="#!" className="hover:text-[#3FA037]">
                  Cookie Policy
                </a>
              </li>
              <li>
                <a href="#!" className="hover:text-[#3FA037]">
                  No-Refund Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-6 border-t border-gray-800 pt-6 md:flex-row md:items-start md:justify-between">
          <p className="text-center text-sm text-gray-500 md:text-left">
            (c) {year} b2bPainPoint. All rights reserved.
          </p>

          <div className="flex w-full flex-col items-center gap-4 md:max-w-3xl md:flex-row md:flex-wrap md:justify-end">
            <div className="text-center text-sm text-gray-500 md:text-right">
              Built for founders who ship.{" "}
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="text-[#3FA037] hover:underline"
              >
                Back to top
              </button>
            </div>
            <div className="flex w-full flex-wrap items-center justify-center gap-4 md:w-auto md:justify-end">
              <a
                href="https://twelve.tools"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center"
              >
                <img
                  src="https://twelve.tools/badge2-light.svg"
                  alt="Featured on Twelve Tools"
                  width={200}
                  height={54}
                  className="h-12 w-auto max-w-full"
                />
              </a>
              <a
                href="https://www.producthunt.com/products/b2bpainpoint?embed=true&utm_source=badge-featured&utm_medium=badge&utm_source=badge-b2bpainpoint"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center"
              >
                <img
                  src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1028181&theme=light&t=1760856399968"
                  alt="b2bPainPoint - Identify and solve real founder pain faster | Product Hunt"
                  width={250}
                  height={54}
                  className="h-12 w-auto max-w-full"
                />
              </a>
              <a
                href="https://fazier.com/launches/b2bpainpoint.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center"
              >
                <img
                  src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=dark"
                  alt="Fazier badge"
                  width={120}
                  height={54}
                  className="h-12 w-auto max-w-full"
                />
              </a>
              <a
                href="https://turbo0.com/item/b2bpainpoint"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center"
              >
                <img
                  src="https://img.turbo0.com/badge-listed-light.svg"
                  alt="Listed on Turbo0"
                  width={150}
                  height={54}
                  className="h-12 w-auto max-w-full"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
