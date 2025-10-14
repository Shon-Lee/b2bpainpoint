import Head from "next/head";
import Link from "next/link";

const PrivacyPolicyPage = () => {
  const siteName = "b2bPainPoint";
  const updated = "October 15, 2025";

  return (
    <>
      <Head>
        <title>Privacy Policy | {siteName}</title>
        <meta
          name="description"
          content="Learn how b2bPainPoint collects, uses, and protects your personal information."
        />
        <meta name="robots" content="index,follow" />
        <link rel="canonical" href="https://b2bpainpoint.com/privacy-policy" />
      </Head>
      <main className="min-h-screen bg-white text-gray-800">
        <section className="bg-slate-50 border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 py-16">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Privacy Policy
            </h1>
            <p className="mt-4 text-base text-slate-600">
              Effective date: {updated}
            </p>
          </div>
        </section>

        <article className="max-w-4xl mx-auto px-4 py-12 space-y-10">
          <p>
            This Privacy Policy explains how {siteName} (“we”, “us”, or “our”)
            collects, uses, and safeguards personal information when you use our
            website, purchase subscriptions, or interact with our services. By
            accessing or using our platform, you agree to this policy.
          </p>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              1. Information We Collect
            </h2>
            <p className="mt-4">
              We collect information you provide directly (such as name, email
              address, company details, payment information) as well as
              automatically gathered technical data (including IP address,
              device information, pages visited, and usage analytics). We may
              also receive data from third-party providers if you choose to
              connect services like Google for authentication.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              2. How We Use Information
            </h2>
            <p className="mt-4">
              We use personal information to deliver and improve our products,
              authenticate users, process payments, communicate with you, and
              meet legal or compliance requirements. We rely on legitimate
              business interests, contractual obligations, and your consent (as
              applicable) as the legal bases for processing.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              3. Sharing and Disclosure
            </h2>
            <p className="mt-4">
              We do not sell your personal data. We may share information with
              service providers who help us operate our platform (such as
              hosting providers, payment processors, analytics tools, or email
              services). These partners are bound by contractual obligations to
              protect your data. We may also disclose information if required by
              law or to enforce our agreements and policies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              4. Data Retention
            </h2>
            <p className="mt-4">
              We retain personal information for as long as necessary to provide
              the services you have requested and to comply with legal, tax, or
              accounting requirements. When we no longer need your data, we will
              delete or anonymize it in accordance with our retention policies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              5. Your Choices
            </h2>
            <p className="mt-4">
              You may update account details, adjust email preferences, or
              exercise rights under applicable privacy laws by contacting us at{" "}
              <a
                href="mailto:support@b2bpainpoint.com"
                className="text-emerald-600 hover:text-emerald-700"
              >
                support@b2bpainpoint.com
              </a>
              . Depending on your location, you may have rights to access,
              correct, delete, or restrict use of your personal information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              6. International Transfers
            </h2>
            <p className="mt-4">
              We may process information in countries outside of your own. We
              take reasonable steps to ensure appropriate safeguards are in
              place when transferring personal data across borders.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              7. Changes to This Policy
            </h2>
            <p className="mt-4">
              We may update this Privacy Policy from time to time. When we make
              material changes, we will post the revised policy on this page and
              update the effective date above.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900">
              8. Contact Us
            </h2>
            <p className="mt-4">
              If you have any questions about this Privacy Policy or how we
              handle your information, please email us at{" "}
              <a
                href="mailto:support@b2bpainpoint.com"
                className="text-emerald-600 hover:text-emerald-700"
              >
                support@b2bpainpoint.com
              </a>{" "}
              or write to: b2bPainPoint, 123 Startup Ave, Remote City, USA.
            </p>
          </section>

          <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Last updated: {updated}
            </p>
            <Link href="/" className="text-sm font-medium text-emerald-600 hover:text-emerald-700">
              Return home
            </Link>
          </div>
        </article>
      </main>
    </>
  );
};

export default PrivacyPolicyPage;

