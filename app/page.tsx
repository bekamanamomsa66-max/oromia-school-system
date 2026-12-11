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
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setLoading(true);

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) setMsg({ ok: false, text: "Invalid email or password." });
      else router.push("/");
    } else if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
      setLoading(false);
      if (error) setMsg({ ok: false, text: error.message });
      else { setMsg({ ok: true, text: "Account created! Please Sign In." }); setMode("signin"); }
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      setLoading(false);
      if (error) setMsg({ ok: false, text: error.message });
      else setMsg({ ok: true, text: "Password reset link sent to your email." });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-blue-100">
        <div className="bg-gradient-to-r from-[#0B132B] via-[#1E3A8A] to-[#1D4ED8] px-8 py-7 text-white border-b-4 border-amber-500">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-extrabold">OSS</div>
            <div>
              <h1 className="text-xl font-bold">Oromia School System</h1>
              <p className="text-blue-200 text-xs">Learning Today, Leading Tomorrow</p>
            </div>
          </div>
        </div>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-slate-900">
            {mode === "signin" ? "Welcome Back" : mode === "signup" ? "Create Account" : "Reset Password"}
          </h2>
          <p className="text-slate-500 text-sm mt-1 mb-5">
            {mode === "signin" ? "Sign in to access Oromia School System." : mode === "signup" ? "Register for a student or staff account." : "Enter your email to receive a reset link."}
          </p>

          {msg && <div className={`p-3 rounded-xl mb-4 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{msg.text}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <input type="text" required placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl" />
            )}
            <input type="email" required placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl" />
            {mode !== "forgot" && (
              <div className="flex gap-2">
                <input type={showPass ? "text" : "password"} required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="px-3.5 bg-slate-50 border rounded-xl">{showPass ? "🙈" : "👁️"}</button>
              </div>
            )}
            {mode === "signin" && (
              <div className="text-right">
                <button type="button" onClick={() => setMode("forgot")} className="text-xs font-semibold text-[#1E3A8A] hover:underline">Forgot Password?</button>
              </div>
            )}
            <button type="submit" disabled={loading} className="w-full bg-[#1E3A8A] text-white font-semibold py-3 rounded-xl">
              {loading ? "Please wait..." : mode === "signin" ? "Sign In" : mode === "signup" ? "Create Account" : "Send Reset Link"}
            </button>
          </form>

          <div className="text-center text-sm text-slate-600 mt-5">
            {mode === "signin" ? (
              <p>Don&apos;t have an account? <button type="button" onClick={() => setMode("signup")} className="text-[#1E3A8A] font-semibold">Create Account</button></p>
            ) : (
              <p>Already have an account? <button type="button" onClick={() => setMode("signin")} className="text-[#1E3A8A] font-semibold">Sign In</button></p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
