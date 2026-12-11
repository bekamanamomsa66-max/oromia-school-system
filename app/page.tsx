 "use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function QuickAccessPage() {
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("Student");
  const router = useRouter();

  const handleEnter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    localStorage.setItem("oss_user", JSON.stringify({ name: fullName.trim(), role }));
    router.push("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-blue-100">
        <div className="bg-gradient-to-r from-[#0B132B] via-[#1E3A8A] to-[#1D4ED8] px-8 py-7 text-white border-b-4 border-amber-500">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-extrabold">
              OSS
            </div>
            <div>
              <h1 className="text-xl font-bold">Oromia School System</h1>
              <p className="text-blue-200 text-xs">Learning Today, Leading Tomorrow</p>
            </div>
          </div>
        </div>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-slate-900">Welcome to Portal</h2>
          <p className="text-slate-500 text-sm mt-1 mb-6">
            Password hin barbaachisu — maqaa kee galchiitii kallattiin seeni.
          </p>

          <form onSubmit={handleEnter} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">Full Name</label>
              <input
                type="text"
                required
                placeholder="Fkn: Bekama Namomsa"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">Select Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
              >
                <option value="Student">Student (Barataa)</option>
                <option value="Teacher">Teacher (Barsiisaa)</option>
                <option value="Admin">Admin (Bulchiinsa)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold py-3.5 rounded-xl transition mt-2"
            >
              Enter Portal →
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
