import React from "react";

const AboutUsSection: React.FC = () => {
  return (
    <section id="about" className="bg-[#E8E7D5] text-[#3F3E42] py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Left: Image + Mission Statement */}
          <div className="flex flex-col space-y-6">
            <img
              src="/aboutus.webp"
              alt="Founders and community illustration"
              className="rounded-2xl w-full object-cover"
              loading="lazy"
            />
            <div className="bg-[#007C3D] text-white p-6 rounded-2xl flex gap-4 items-start">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#3FA037] text-[#3F3E42] text-2xl">
                💡
              </div>
              <div>
                <h3 className="uppercase font-bold text-sm tracking-wide">
                  Mission Statement
                </h3>
                <p className="mt-1">
                  I’m building tools and a community to help founders stop chasing hype and start solving real problems — empowering honest builders with real insights, not fairy tales.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Text Content */}
          <div>
            <span className="uppercase text-sm text-[#3FA037] font-semibold tracking-wider">
              About Me
            </span>
            <h2 className="text-4xl font-bold mt-4">
              Tired of the
              <span className=" text-[#007C3D] px-2 rounded font-extrabold">
                ‘How I made a $50K MRR SaaS in 30 Days’
              </span>{" "}
              Fairy Tales? Me Too
            </h2>
            <div className="mt-6 space-y-4 text-[#3F3E42]">
              <p>
                I’ve been obsessed with what good software can do since I was a kid. While others read fairy tales, I devoured systems, tools, and data. By my first year of college I was deep into economics, coding, and data analysis — determined to become the kind of founder who actually fixes real problems in the world.
              </p>
              <p>
                Then I started working with actual founders. And to my horror,{" "}
                <b>
                  most of them have no idea what problem they’re solving, who their target audience is, or why they’re even building in the first place
                </b>
                . The “hustle-bro” culture and the current AI hype have only made it worse. Everyone seems to think a good SaaS will just pop out of thin air if they pay for ChatGPT Plus.
              </p>
              <p>
                And communities? They’re supposed to be where founders learn and share. Instead,{" "}
                <b>it feels like living inside the “Dead Internet Theory” for real.</b> r/saas is drowning in obviously AI-generated “how I made $XX MRR in a month” posts with generic advice that ignores the hard stuff founders actually face — the hard, ugly work of banging your head against the wall every day just to find product-market fit, real customers, and build something that actually works.
              </p>
              <p>
                That’s why I spent the past year analysing and building something different: a database of actual problems professionals face every day — their workflows, pain points, and traits — plus how founders can find them and actually help.
              </p>
              <p>
                On top of that, I’m creating an{" "}
                <strong>exclusive community of real founders</strong> — people tired of AI hype and hustle-bro BS — where we can talk honestly about our products, share feedback, and support each other. I will be there too{" "}
                <strong>not as a guru, but as a partner</strong>: a business nerd who reads case studies like manga,{" "}
                <b>gives honest feedback from the customer’s side</b>, and stands beside you on this journey.
              </p>
              <p className="text-[#007C3D] font-semibold italic">📎 Clippy together strong.</p>
            </div>

            <h4 className="text-xl font-semibold mt-8 mb-4">
              Key Values and Vision
            </h4>
            <ul className="flex flex-wrap gap-4">
              {[
                "Innovation",
                "Transparency",
                "Real Problem Solving",
                "Community over Hype",
                "Empowerment",
              ].map((value) => (
                <li
                  key={value}
                  className="flex items-center gap-2 bg-[#C1BEBC] px-4 py-2 rounded-full text-[#3F3E42]"
                >
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#3FA037] text-[#3F3E42]">
                    ✓
                  </span>
                  <span>{value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUsSection;
