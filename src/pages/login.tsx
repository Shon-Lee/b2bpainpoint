// filepath: src/pages/login.tsx
import { signIn, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";

/**
 * Sanitize callbackUrl:
 * - Allows same-origin absolute URLs (http://localhost:3000/...) or
 * - Relative paths like "/search?q=x"
 * Falls back to "/".
 */
function getSafeCallbackUrl(raw: string | string[] | undefined, origin: string): string {
  const fallback = "/";
  if (!raw) return fallback;
  const val = Array.isArray(raw) ? raw[0] : raw;

  try {
    // Relative path -> ok
    if (val.startsWith("/")) return val;

    // Absolute URL -> only allow same-origin
    const u = new URL(val);
    if (u.origin === origin) return u.href;

    return fallback;
  } catch {
    return fallback;
  }
}

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // UI state
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Auth state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Resolve a safe callbackUrl once router is ready
  const callbackUrl = useMemo(() => {
    if (typeof window === "undefined") return "/";
    return getSafeCallbackUrl(router.query?.callbackUrl, window.location.origin);
  }, [router.query?.callbackUrl]);

  // If already signed in, bounce to callbackUrl (or home)
  useEffect(() => {
    if (status === "authenticated") {
      router.replace(callbackUrl || "/");
    }
  }, [status, router, callbackUrl]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        redirect: false, // handle redirect manually
        email,
        password,
        callbackUrl, // preserve destination
      });

      if (result?.error) {
        // Map common NextAuth errors to friendly messages
        const friendly =
          result.error === "CredentialsSignin"
            ? "Invalid email or password"
            : result.error;
        setError(friendly || "Sign-in failed");
      } else if (result?.ok) {
        // If NextAuth claims ok, navigate to callbackUrl
        router.replace(callbackUrl || "/");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to create account");
      }

      // Auto-login after successful signup
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
        callbackUrl,
      });

      if (result?.error) {
        setMessage("Account created. Please sign in.");
        setIsSignUp(false);
      } else {
        router.replace(callbackUrl || "/");
      }
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setMessage("Please enter your email first");
      return;
    }
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Check your email for a password reset link");
      } else {
        setMessage(data?.message || "Something went wrong");
      }
    } catch {
      setMessage("Failed to request password reset");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#E8E7D5]">
        <Navbar />
        <main className="flex items-center justify-center px-4 py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4DB33D]" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E8E7D5]">
      <Navbar />
      <main className="flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-xl shadow-lg max-w-md w-full overflow-hidden" />
        {/* Tabs */}
        <div className="flex text-center">
          <button
            onClick={() => setIsSignUp(false)}
            className={`w-1/2 py-4 text-lg font-medium transition-colors ${
              !isSignUp
                ? "text-[#4DB33D] border-b-2 border-[#4DB33D]"
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            Sign in
          </button>
          <button
            onClick={() => setIsSignUp(true)}
            className={`w-1/2 py-4 text-lg font-medium transition-colors ${
              isSignUp
                ? "text-[#4DB33D] border-b-2 border-[#4DB33D]"
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            Sign up
          </button>
        </div>

        <div className="p-8">
          <h1 className="text-2xl font-bold text-[#3F3E42] mb-6">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>

          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
              <p className="text-red-700">{error}</p>
            </div>
          )}
          {message && (
            <div className="mb-6 bg-blue-50 border-l-4 border-blue-400 p-4 rounded-md">
              <p className="text-blue-700">{message}</p>
            </div>
          )}

          {isSignUp ? (
            <form onSubmit={handleSignUp} className="space-y-5">
              <div>
                <label htmlFor="signup-name" className="block text-sm font-medium text-[#3F3E42] mb-1.5">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-[#C1BEBC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4DB33D] focus:border-transparent transition-all"
                  required
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-[#3F3E42] mb-1.5">
                  Email address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-[#C1BEBC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4DB33D] focus:border-transparent transition-all"
                  required
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-sm font-medium text-[#3F3E42] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-[#C1BEBC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4DB33D] focus:border-transparent transition-all"
                    required
                    placeholder="At least 8 characters"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowPassword((s) => !s)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <p className="mt-1 text-xs text-gray-500">Must be at least 8 characters</p>
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-medium text-[#3F3E42] mb-1.5">
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-[#C1BEBC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4DB33D] focus:border-transparent transition-all"
                    required
                    placeholder="Confirm your password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-[#4DB33D] hover:bg-[#3FA037] text-white rounded-lg font-medium transition-colors flex justify-center items-center"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin mr-2" />
                    Creating account...
                  </>
                ) : (
                  "Create account"
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-[#3F3E42] mb-1.5">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-[#C1BEBC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4DB33D] focus:border-transparent transition-all"
                  required
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label htmlFor="login-password" className="block text-sm font-medium text-[#3F3E42]">
                    Password
                  </label>
                  <Link href="/forgot-password" className="text-sm text-[#4DB33D] hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-[#C1BEBC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4DB33D] focus:border-transparent transition-all"
                    required
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowPassword((s) => !s)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-[#4DB33D] hover:bg-[#3FA037] text-white rounded-lg font-medium transition-colors flex justify-center items-center"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin mr-2" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>
          )}

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#C1BEBC]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-4 text-sm text-gray-500">Or continue with</span>
            </div>
          </div>

          {/* Google SSO */}
          <button
            onClick={() =>
              signIn("google", {
                callbackUrl,
                // Helps avoid silent re-sign in if the IdP session is alive:
                prompt: "select_account",
              })
            }
            className="w-full flex items-center justify-center gap-3 border border-gray-300 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {/* Simple Google G icon (no extra deps) */}
            <svg width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
              <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
              <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
              <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
            </svg>
            <span className="text-gray-700 font-medium">
              {isSignUp ? "Sign up with Google" : "Sign in with Google"}
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
