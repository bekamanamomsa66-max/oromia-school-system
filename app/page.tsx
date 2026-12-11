 "use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const router = useRouter();

  const switchMode = (newMode: "signin" | "signup" | "forgot") => {
    setMode(newMode);
    setMessage(null);
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) {
        setMessage({ type: "error", text: "Email ykn Password sirrii miti. Irra deebi'ii yaali." });
      } else {
        router.push("/dashboard");
      }
      return;
    }

    if (mode === "signup") {
      if (password.length < 6) {
        setLoading(false);
        setMessage({ type: "error", text: "Password yoo xiqqaate qubee ykn lakkoofsa 6 ta'uu qaba." });
        return;
      }
      if (password !== confirmPassword) {
        setLoading(false);
        setMessage({ type: "error", text: "Password lamaan wal hin fakkaatu!" });
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      setLoading(false);
      if (error) {
        setMessage({ type: "error", text: "Dogoggora: " + error.message });
      } else if (data.session) {
        router.push("/dashboard");
      } else {
        setMessage({ type: "success", text: "Akkawuntiin uumameera! Amma Sign In gootee seeni." });
        setMode("signin");
      }
      return;
    }

    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setLoading(false);
      if (error) {
        setMessage({ type: "error", text: "Dogoggora: " + error.message });
      } else {
        setMessage({
          type: "success",
          text: "Linkiin password jijjiiruuf gargaaru gara email keetti ergameera. Email kee ilaali.",
        });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        <div className="bg-[#0B132B] px-8 py-8 text-white">
          <h1 className="text-2xl font-bold tracking-tight">Oromia School</h1>
          <p className="text-slate-300 text-sm mt-1">Excellence in Education</p>
        </div>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-slate-900">
            {mode === "signin" && "Welcome back"}
            {mode === "signup" && "Create your account"}
            {mode === "forgot" && "Forgot Password?"}
          </h2>
          <p className="text-slate-500 text-sm mt-1 mb-6">
            {mode === "signin" && "Sign in to access the school dashboard."}
            {mode === "signup" && "Register first to access the school dashboard."}
            {mode === "forgot" && "Email kee galchi; linkii password ittiin jijjiirtu siif ergina."}
          </p>

          {message && (
            <div
              className={`p-3.5 rounded-xl mb-5 text-sm font-medium ${
                message.type === "error"
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:bg-white transition"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:bg-white transition"
              />
            </div>

            {mode !== "forgot" && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-semibold text-slate-800">Password</label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:bg-white transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl hover:bg-slate-100 transition text-slate-700"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
            )}

            {mode === "signup" && (
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">Confirm Password</label>
                <div className="flex items-center gap-2">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:bg-white transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl hover:bg-slate-100 transition text-slate-700"
                  >
                    {showConfirmPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0F766E] hover:bg-[#0D655E] text-white font-semibold py-3.5 rounded-xl shadow-sm transition disabled:opacity-50 mt-2"
            >
              {loading
                ? "Eegi..."
                : mode === "signin"
                ? "Sign In"
                : mode === "signup"
                ? "Create Account"
                : "Send Reset Link"}
            </button>
          </form>

          <div className="text-center text-sm text-slate-600 mt-6">
            {mode === "signin" && (
              <p>
                Akkawuntii hin qabduu?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="text-[#0F766E] font-semibold hover:underline"
                >
                  Create Account
                </button>
              </p>
            )}
            {mode === "signup" && (
              <p>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="text-[#0F766E] font-semibold hover:underline"
                >
                  Sign In
                </button>
              </p>
            )}
            {mode === "forgot" && (
              <p>
                Password kee yaadattee?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="text-[#0F766E] font-semibold hover:underline"
                >
                  Sign In
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
