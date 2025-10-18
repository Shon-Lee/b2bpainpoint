import { signIn, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";

/**
 * Sanitize callbackUrl:
 * - Allows same-origin absolute URLs (http://localhost:3000/...)
 * - Relative paths like "/search?q=x"
 * Falls back to "/".
 */
function getSafeCallbackUrl(raw: string | string[] | undefined, origin: string): string {
  const fallback = "/";
  if (!raw) return fallback;
  const val = Array.isArray(raw) ? raw[0] : raw;

  try {
    if (val.startsWith("/")) return val;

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

  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const callbackUrl = useMemo(() => {
    if (typeof window === "undefined") return "/";
    return getSafeCallbackUrl(router.query?.callbackUrl, window.location.origin);
  }, [router.query?.callbackUrl]);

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
        redirect: false,
        email,
        password,
        callbackUrl,
      });

      if (result?.error) {
        const friendly =
          result.error === "CredentialsSignin"
            ? "Invalid email or password"
            : result.error;
        setError(friendly || "Sign-in failed");
      } else if (result?.ok) {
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

  const getInputTextStyle = (value: string) => ({
    color: value ? "#000000" : "#3F3E42",
    WebkitTextFillColor: value ? "#000000" : "#3F3E42",
  });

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
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[#4DB33D]" />
        </main>
      </div>
    );
  }

  if (session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#E8E7D5]">
      <Navbar />
      <main className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.1fr_minmax(0,1fr)] lg:items-center">
          <section className="hidden rounded-3xl border border-[#d4d1c0] bg-white/80 p-10 shadow-xl shadow-[#d6d4c245] lg:flex lg:flex-col lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#3FA037]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#4DB33D]" aria-hidden="true" />
                Customer painpoint intelligence
              </span>
              <h1 className="mt-4 text-4xl font-semibold leading-tight text-[#2F2E33]">
                No more guessing what your users need.
              </h1>
              <p className="mt-4 max-w-md text-base text-[#55525b]">
                Tap into a living database of validated pain points, hidden customer needs, and in-market signals so you can ship solutions with confidence.
              </p>
            </div>
            <ul className="mt-10 space-y-4 text-sm text-[#3F3E42]">
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-[#4DB33D]" aria-hidden="true" />
                <span>Search thousands of vetted pain points segmented by industry, job-to-be-done, and urgency.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-[#4DB33D]" aria-hidden="true" />
                <span>Unlock context packs with triggers, buyer quotes, and solution gaps pulled from real conversations.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-[#4DB33D]" aria-hidden="true" />
                <span>Grow alongside an invite-only founder community sharing what works right now.</span>
              </li>
            </ul>
          </section>

          <div className="ml-auto w-full max-w-md rounded-3xl border border-[#e0ddce] bg-white shadow-xl shadow-[#d6d4c245]">
            <div className="flex">
              <button
                onClick={() => setIsSignUp(false)}
                aria-pressed={!isSignUp}
                className={`w-1/2 border-b-2 py-4 text-lg font-medium transition-colors ${
                  !isSignUp
                    ? "border-[#4DB33D] text-[#4DB33D]"
                    : "border-transparent text-gray-500 hover:bg-gray-50"
                }`}
              >
                Sign in
              </button>
              <button
                onClick={() => setIsSignUp(true)}
                aria-pressed={isSignUp}
                className={`w-1/2 border-b-2 py-4 text-lg font-medium transition-colors ${
                  isSignUp
                    ? "border-[#4DB33D] text-[#4DB33D]"
                    : "border-transparent text-gray-500 hover:bg-gray-50"
                }`}
              >
                Sign up
              </button>
            </div>

            <div className="p-8">
              <p className="text-sm font-medium uppercase tracking-wide text-[#8C8A7A]">
                {isSignUp ? "Create your workspace" : "Welcome back"}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#3F3E42]">
                {isSignUp ? "Start collaborating in minutes" : "Sign in to continue"}
              </h2>

              {error && (
                <div className="mt-6 rounded-md border-l-4 border-red-400 bg-red-50 p-4">
                  <p className="text-red-700">{error}</p>
                </div>
              )}
              {message && (
                <div className="mt-6 rounded-md border-l-4 border-blue-400 bg-blue-50 p-4">
                  <p className="text-blue-700">{message}</p>
                </div>
              )}

              {isSignUp ? (
                <form onSubmit={handleSignUp} className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="signup-name" className="mb-1.5 block text-sm font-medium text-[#3F3E42]">
                      Full Name
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-lg border border-[#C1BEBC] bg-white px-4 py-3 font-medium text-black placeholder:text-[#6F6D72] transition-all focus:border-[#4DB33D] focus:bg-white focus:text-black focus:outline-none focus:ring-2 focus:ring-[#BCE7C2]"
                      style={getInputTextStyle(name)}
                      required
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label htmlFor="signup-email" className="mb-1.5 block text-sm font-medium text-[#3F3E42]">
                      Email address
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-[#C1BEBC] bg-white px-4 py-3 font-medium text-black placeholder:text-[#6F6D72] transition-all focus:border-[#4DB33D] focus:bg-white focus:text-black focus:outline-none focus:ring-2 focus:ring-[#BCE7C2]"
                      style={getInputTextStyle(email)}
                      required
                      placeholder="you@example.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="signup-password" className="mb-1.5 block text-sm font-medium text-[#3F3E42]">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-lg border border-[#C1BEBC] bg-white px-4 py-3 font-medium text-black placeholder:text-[#6F6D72] transition-all focus:border-[#4DB33D] focus:bg-white focus:text-black focus:outline-none focus:ring-2 focus:ring-[#BCE7C2]"
                        style={getInputTextStyle(password)}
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
                    <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium text-[#3F3E42]">
                      Confirm password
                    </label>
                    <div className="relative">
                      <input
                        id="confirm-password"
                        type={showPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full rounded-lg border border-[#C1BEBC] bg-white px-4 py-3 font-medium text-black placeholder:text-[#6F6D72] transition-all focus:border-[#4DB33D] focus:bg-white focus:text-black focus:outline-none focus:ring-2 focus:ring-[#BCE7C2]"
                        style={getInputTextStyle(confirmPassword)}
                        required
                        placeholder="Confirm your password"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center rounded-lg bg-[#4DB33D] px-4 py-3 font-medium text-white transition-colors hover:bg-[#3FA037] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={20} className="mr-2 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      "Create account"
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-[#3F3E42]">
                      Email address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-[#C1BEBC] bg-white px-4 py-3 font-medium text-black placeholder:text-[#6F6D72] transition-all focus:border-[#4DB33D] focus:bg-white focus:text-black focus:outline-none focus:ring-2 focus:ring-[#BCE7C2]"
                      style={getInputTextStyle(email)}
                      required
                      placeholder="you@example.com"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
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
                        className="w-full rounded-lg border border-[#C1BEBC] bg-white px-4 py-3 font-medium text-black placeholder:text-[#6F6D72] transition-all focus:border-[#4DB33D] focus:bg-white focus:text-black focus:outline-none focus:ring-2 focus:ring-[#BCE7C2]"
                        style={getInputTextStyle(password)}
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
                    className="flex w-full items-center justify-center rounded-lg bg-[#4DB33D] px-4 py-3 font-medium text-white transition-colors hover:bg-[#3FA037] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={20} className="mr-2 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      "Sign in"
                    )}
                  </button>
                </form>
              )}

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#C1BEBC]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-4 text-sm text-gray-500">Or continue with</span>
                </div>
              </div>

              <button
                onClick={() =>
                  signIn("google", {
                    callbackUrl,
                    prompt: "select_account",
                  })
                }
                className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 px-4 py-3 transition-colors hover:bg-gray-50"
              >
                <svg width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
                  <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
                  <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
                  <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
                </svg>
                <span className="text-gray-700 font-medium">
                  {isSignUp ? "Sign up with Google" : "Sign in with Google"}
                </span>
              </button>
              <a
                href="https://giphy.com/gifs/GbPru204dTDfG"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex w-full items-center justify-center gap-3 rounded-lg border border-[#4DB33D] px-4 py-3 text-[#4DB33D] transition-colors hover:bg-[#E8E7D5]"
              >
                <span className="font-semibold">Sign up with Onlyfan</span>
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
