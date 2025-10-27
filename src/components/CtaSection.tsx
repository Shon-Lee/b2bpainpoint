import React from "react";
import { useRouter } from "next/router";

const CtaSection = () => {
  const router = useRouter();

  return (
    <section
      id="cta"
      className="relative w-full overflow-hidden bg-[#F3F1E7] px-4 py-24 sm:px-6 lg:px-0"
    >
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(0deg, rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center justify-center text-center">
        <div className="mb-8">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#007C3D] text-2xl font-bold text-white">
            GO
          </span>
        </div>

        <h2 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight text-[#0F1C1A] md:text-5xl">
          Ready to build with <span className="text-[#007C3D]">real insight</span>?
        </h2>

        <p className="mx-auto mb-10 max-w-xl text-lg text-[#3F3E42]">
          Stop guessing. Get validated problems, clear entry playbooks, and a community of real founders to help you launch with confidence.
        </p>

        <div className="flex w-full flex-col gap-4 sm:flex-row sm:justify-center">
          <button
            onClick={() =>
              document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })
            }
            className="w-full rounded-md bg-[#007C3D] px-7 py-3 font-semibold text-white transition-colors hover:bg-[#3FA037] sm:w-auto"
          >
            See Pricing
          </button>

          <button
            onClick={() => router.push("/dashboard")}
            className="w-full rounded-md border-2 border-[#007C3D] px-7 py-3 font-semibold text-[#007C3D] transition-colors hover:bg-[#007C3D] hover:text-white sm:w-auto"
          >
            See the Demo
          </button>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
