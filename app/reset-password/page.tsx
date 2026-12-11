 "use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const router = useRouter();

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (password.length < 6) {
      setMessage({ type: "error", text: "Password yoo xiqqaate qubee ykn lakkoofsa 6 ta'uu qaba." });
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ type: "error", text: "Password lamaan wal hin fakkaatu!" });
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password: password,
    });

    setLoading(false);

    if (error) {
      setMessage({ type: "error", text: "Dogoggora: " + error.message });
    } else {
      setMessage({
        type: "success",
        text: "Password milkaa'inaan jijjiirameera! Gara fuula seensaa deemaa jirta...",
      });
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        {/* Mata Duree Gubbaa (Dark Header) */}
        <div className="bg-[#0B132B] px-8 py-8 text-white">
          <h1 className="text-2xl font-bold tracking-tight">Oromia School</h1>
          <p className="text-slate-300 text-sm mt-1">Excellence in Education</p>
        </div>

        {/* Qaama Formii (Form Body) */}
        <div className="p-8">
          <h2 className="text-2xl font-bold text-slate-900">Password Jijjiiri</h2>
          <p className="text-slate-500 text-sm mt-1 mb-6">
            Password haaraa galchuun akkawuntii keetti seeni.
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

          <form onSubmit={handleUpdatePassword} className="space-y-5">
            {/* Password Haaraa */}
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Password Haaraa Galchi
              </label>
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
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Password Haaraa Mirkaneessi
              </label>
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
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {/* Qulfii Magariisa (Submit Button) */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0F766E] hover:bg-[#0D655E] text-white font-semibold py-3.5 rounded-xl shadow-sm transition disabled:opacity-50 mt-2"
            >
              {loading ? "Jijjiiraa jira..." : "Password Jijjiiri"}
            </button>
          </form>

          {/* Gara Sign In Deebi'uu */}
          <p className="text-center text-sm text-slate-600 mt-6">
            Password kee yaadattee?{" "}
            <a href="/login" className="text-[#0F766E] font-semibold hover:underline">
              Sign In
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
