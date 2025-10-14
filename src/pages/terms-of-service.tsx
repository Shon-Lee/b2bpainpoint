import Head from "next/head";
import Link from "next/link";

const TermsOfServicePage = () => {
  const siteName = "b2bPainPoint";
  const updated = "October 15, 2025";

  return (
    <>
      <Head>
        <title>Terms of Service | {siteName}</title>
        <meta
          name="description"
          content="Read the terms and conditions that govern the use of b2bPainPoint."
        />
        <meta name="robots" content="index,follow" />
        <link rel="canonical" href="https://b2bpainpoint.com/terms-of-service" />
      </Head>

      <main className="min-h-screen bg-white text-gray-900">
        <section className="bg-slate-50 border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 py-16">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Terms of Service
            </h1>
            <p className="mt-4 text-base text-slate-600">
              Effective date: {updated}
            </p>
          </div>
        </section>

        <article className="max-w-4xl mx-auto px-4 py-12 space-y-10">
          <p>
            These Terms of Service (“Terms”) govern your access to and use of
            the {siteName} website, dashboards, and related services
            (collectively, the “Services”). By creating an account, subscribing,
            or using our Services, you agree to be bound by these Terms.
          </p>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              1. Eligibility & Accounts
            </h2>
            <p className="mt-4">
              You must be at least 18 years old and capable of forming a legally
              binding contract to use our Services. You agree to provide
              accurate, complete information when creating an account and to
              keep your login credentials secure. You are responsible for any
              activity under your account.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              2. Subscriptions & Payments
            </h2>
            <p className="mt-4">
              Subscription fees, billing cycles, and included features are
              described on our pricing page. By starting a subscription, you
              authorize us (and our payment processors) to charge all applicable
              fees. Except where required by law, all payments are non-refundable.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              3. Acceptable Use
            </h2>
            <p className="mt-4">
              You agree not to misuse the Services, attempt unauthorized access,
              interfere with security features, or use the Services in a way
              that infringes the rights of others. We may suspend or terminate
              accounts that violate these Terms or applicable law.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              4. Intellectual Property
            </h2>
            <p className="mt-4">
              All content, features, and functionality (including text, data,
              graphics, logos, and software) are owned by {siteName} or our
              licensors. You receive a limited, non-transferable license to use
              the Services for your internal business purposes, subject to these
              Terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              5. Disclaimer & Limitation of Liability
            </h2>
            <p className="mt-4">
              The Services are provided “as is” without warranties of any kind.
              To the fullest extent permitted by law, {siteName} and its
              affiliates shall not be liable for any indirect, incidental,
              special, consequential, or punitive damages, or any loss of
              profits or revenues arising from your use of the Services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              6. Termination
            </h2>
            <p className="mt-4">
              We may suspend or terminate your access to the Services at any
              time for violation of these Terms or for any other reason. You may
              cancel your subscription at the end of the current billing period
              via your account settings or by contacting us at{" "}
              <a
                href="mailto:support@b2bpainpoint.com"
                className="text-emerald-600 hover:text-emerald-700"
              >
                support@b2bpainpoint.com
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              7. Governing Law
            </h2>
            <p className="mt-4">
              These Terms are governed by the laws of the State of Delaware,
              USA, without regard to conflict of law principles. Any disputes
              shall be resolved in the state or federal courts located in
              Delaware, unless otherwise required by applicable law.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              8. Changes to the Terms
            </h2>
            <p className="mt-4">
              We may update these Terms from time to time. If changes are
              material, we will notify you through the Services or by email at
              least 14 days before they take effect. Continued use after the
              update constitutes acceptance.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              9. Contact
            </h2>
            <p className="mt-4">
              Questions about these Terms? Reach us at{" "}
              <a
                href="mailto:legal@b2bpainpoint.com"
                className="text-emerald-600 hover:text-emerald-700"
              >
                legal@b2bpainpoint.com
              </a>{" "}
              or by mail at: b2bPainPoint, 123 Startup Ave, Remote City, USA.
            </p>
          </section>

          <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
            <p className="text-sm text-slate-500">Last updated: {updated}</p>
            <Link href="/" className="text-sm font-medium text-emerald-600 hover:text-emerald-700">
              Return home
            </Link>
          </div>
        </article>
      </main>
    </>
  );
};

export default TermsOfServicePage;

