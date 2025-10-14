import { useState } from "react";
import Link from "next/link";
import { Loader2, ArrowLeft, Mail, AlertCircle } from "lucide-react";
import Head from "next/head";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      setSuccess(true);
      
      // In development, show the code for testing if provided
      if (process.env.NODE_ENV === 'development' && data.code) {
        console.log("Reset code for testing:", data.code);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Reset Password - SaasLand</title>
        <meta name="description" content="Reset your SaasLand account password" />
      </Head>
      
      <div className="min-h-screen flex items-center justify-center bg-[#E8E7D5] p-4">
        <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-8">
          <h1 className="text-2xl font-bold text-[#3F3E42] mb-2">Reset your password</h1>
          
          {!success ? (
            <>
              <p className="text-gray-600 mb-6">
                Enter your email address and we'll send you a code to reset your password.
              </p>

              {error && (
                <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-md flex items-start">
                  <AlertCircle className="text-red-500 mr-3 flex-shrink-0 mt-0.5" size={18} />
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-[#3F3E42] mb-1.5">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4DB33D] focus:border-transparent transition-all text-[#3F3E42]"
                      required
                      placeholder="you@example.com"
                      disabled={loading}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-[#4DB33D] hover:bg-[#3FA037] text-white rounded-lg font-medium transition-colors flex justify-center items-center disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="animate-spin mr-2" />
                      Sending reset instructions...
                    </>
                  ) : (
                    "Send reset instructions"
                  )}
                </button>
              </form>
            </>
          ) : (
            <div>
              <div className="mb-6 bg-green-50 border-l-4 border-green-400 p-4 rounded-md">
                <h3 className="text-green-800 font-medium mb-1">Check your email</h3>
                <p className="text-green-700 text-sm">
                  If an account exists for {email}, you'll receive a password reset code shortly.
                </p>
              </div>
              <p className="text-gray-600 mb-6">
                Please check your inbox and enter the 6-digit code on the next screen to continue.
              </p>
              <Link 
                href="/reset-password" 
                className="w-full py-3 px-4 bg-[#4DB33D] hover:bg-[#3FA037] text-white rounded-lg font-medium transition-colors flex justify-center items-center"
              >
                Continue to reset password
              </Link>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link href="/login" className="text-[#4DB33D] hover:underline text-sm flex items-center justify-center">
              <ArrowLeft size={16} className="mr-1" />
              Back to login
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}