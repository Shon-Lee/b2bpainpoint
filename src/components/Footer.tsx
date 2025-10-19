// src/components/Footer.tsx
import React from "react";

const Footer: React.FC = () => {
  const year = new Date().getFullYear();

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-saas-black border-t border-gray-800 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <button
              onClick={() => go("top")}
              className="inline-block mb-4 text-left focus:outline-none"
              aria-label="b2bPainPoint – back to top"
            >
              <span className="text-2xl font-black bg-gradient-to-r from-[#007C3D] to-[#3FA037] bg-clip-text text-transparent tracking-tight">
                b2bPainPoint
              </span>
            </button>

            <p className="text-gray-400 mb-4 max-w-xs">
              Validated customer problems, clear entry playbooks, and a real founder
              community. Build a B2B product without guessing.
            </p>

            {/* email */}
            <div className="text-gray-400">
              <a
                href="mailto:shonlee.ha@gmail.com"
                className="hover:text-[#3FA037] transition-colors"
              >
                shonlee.ha@gmail.com
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Product</h3>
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

          {/* Company */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Company</h3>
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
                <a
                  href="mailto:shonlee.ha@gmail.com"
                  className="hover:text-[#3FA037]"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Legal</h3>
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
              <li><a href="#!" className="hover:text-[#3FA037]">Cookie Policy</a></li>
              <li><a href="#!" className="hover:text-[#3FA037]">No-Refund Policy</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © {year} b2bPainPoint. All rights reserved.
          </p>
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="text-gray-500 text-sm text-center md:text-left">
              Built for founders who ship.{" "}
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="text-[#3FA037] hover:underline"
              >
                Back to top
              </button>
            </div>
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
                className="h-[54px] w-[200px] max-w-full"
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
                className="h-[54px] w-[250px] max-w-full"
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
                className="h-[54px] w-[120px] max-w-full"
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
                className="h-[54px] w-auto max-w-full"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
