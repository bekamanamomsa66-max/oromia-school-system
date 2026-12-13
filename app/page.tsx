 "use client";

import React, { useState, useEffect } from "react";
import { createClient, User } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface Student {
  id: string;
  name: string;
  grade: string;
  score: number;
  afaan_oromoo?: number;
  english?: number;
  math?: number;
  science?: number;
}

export default function OromiaSchoolSystem() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot">("login");

  const [fullName, setFullName] = useState<string>("");
  const [loginEmail, setLoginEmail] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [authError, setAuthError] = useState<string>("");
  const [authSuccess, setAuthSuccess] = useState<string>("");

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [newName, setNewName] = useState<string>("");
  const [newGrade, setNewGrade] = useState<string>("9");
  const [newOromo, setNewOromo] = useState<string>("");
  const [newEnglish, setNewEnglish] = useState<string>("");
  const [newMath, setNewMath] = useState<string>("");
  const [newScience, setNewScience] = useState<string>("");

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("oss_grade_filter") || "All";
    }
    return "All";
  });

  const [reportStudent, setReportStudent] = useState<Student | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;

    const loadStudents = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("score", { ascending: false });

      if (isMounted) {
        if (!error && data) {
          setStudents(data as Student[]);
        }
        setLoading(false);
      }
    };

    loadStudents();
    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    const { error } = await supabase.auth.signUp({
      email: loginEmail.trim(),
      password: loginPassword,
      options: { data: { full_name: fullName.trim() } },
    });

    if (error) {
      setAuthError("Galmaa'uun hin danda'amne: " + error.message);
    } else {
      setAuthSuccess("Milkaa'inaan galmoofteetta! Amma Email fi Password keetiin seeni.");
      setAuthMode("login");
      setLoginPassword("");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });

    if (error) {
      setAuthError("Email ykn Password dogoggoraa dha!");
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    const { error } = await supabase.auth.resetPasswordForEmail(loginEmail.trim(), {
      redirectTo: window.location.origin,
    });

    if (error) {
      setAuthError("Ergaan hin ergamne: " + error.message);
    } else {
      setAuthSuccess("Linkiin password haaraa ittiin uummattu gara Email keetti ergameera!");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleFilterChange = (grade: string) => {
    setSelectedGradeFilter(grade);
    localStorage.setItem("oss_grade_filter", grade);
  };

  const clamp = (val: string | number | undefined) =>
    Math.min(100, Math.max(0, Number(val) || 0));

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const ao = clamp(newOromo);
    const en = clamp(newEnglish);
    const ma = clamp(newMath);
    const sc = clamp(newScience);
    const avg = Number(((ao + en + ma + sc) / 4).toFixed(1));

    const { data, error } = await supabase
      .from("students")
      .insert([
        {
          name: newName.trim(),
          grade: newGrade,
          afaan_oromoo: ao,
          english: en,
          math: ma,
          science: sc,
          score: avg,
        },
      ])
      .select();

    if (!error && data) {
      setStudents((prev) => [...prev, data[0] as Student]);
      setNewName("");
      setNewOromo("");
      setNewEnglish("");
      setNewMath("");
      setNewScience("");
    } else if (error) {
      alert("Dogoggora: " + error.message);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (!window.confirm("Barataa kana haquu mirkaneessitaa?")) return;
    const { error } = await supabase.from("students").delete().eq("id", id);
    if (!error) {
      setStudents((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const getStudentRank = (target: Student) => {
    const classMates = students
      .filter((s) => s.grade === target.grade)
      .sort((a, b) => (b.score || 0) - (a.score || 0));
    const rankIndex = classMates.findIndex((s) => s.id === target.id);
    return `${rankIndex + 1} / ${classMates.length}`;
  };

  const filteredStudents = students.filter((student) => {
    const matchesName = student.name
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesGrade =
      selectedGradeFilter === "All" || student.grade === selectedGradeFilter;
    return matchesName && matchesGrade;
  });

  const totalStudents = students.length;
  const averageScore =
    totalStudents > 0
      ? (
          students.reduce((acc, s) => acc + (s.score || 0), 0) / totalStudents
        ).toFixed(1)
      : "0.0";
  const topStudent =
    totalStudents > 0
      ? [...students].sort((a, b) => (b.score || 0) - (a.score || 0))[0]
      : null;
  if (authLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-amber-400 font-bold">
        OSS Nageenya Mirkaneessaa Jira...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-stone-100 flex flex-col justify-between">
        <div className="h-2.5 w-full flex">
          <div className="w-1/3 bg-red-600"></div>
          <div className="w-1/3 bg-emerald-700"></div>
          <div className="w-1/3 bg-zinc-950"></div>
        </div>

        <div className="max-w-md w-full mx-auto bg-white p-8 rounded-2xl shadow-xl border-t-4 border-emerald-700 my-auto">
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 text-zinc-950 flex items-center justify-center font-black text-2xl shadow-md border-2 border-red-600 mb-3">
              OSS
            </div>
            <h1 className="text-2xl font-black text-zinc-900">
              {authMode === "login"
                ? "Seensa Bulchiinsa OSS"
                : authMode === "register"
                ? "Akkaawuntii Haaraa Uumi"
                : "Jecha Iccitii Deebisi"}
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Oromia School Management System
            </p>
          </div>

          <form
            onSubmit={
              authMode === "login"
                ? handleLogin
                : authMode === "register"
                ? handleRegister
                : handleForgotPassword
            }
            className="space-y-4"
          >
            {authMode === "register" && (
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase">
                  Maqaa Guutuu (Full Name)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Fkn: Bekama Namomsa"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="border border-stone-300 p-3 rounded-xl w-full mt-1 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase">
                Email
              </label>
              <input
                type="email"
                required
                placeholder="maqaa@oromiaschool.edu.et"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="border border-stone-300 p-3 rounded-xl w-full mt-1 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
              />
            </div>

            {authMode !== "forgot" && (
              <div>
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-zinc-700 uppercase">
                    Jecha Iccitii (Password)
                  </label>
                  {authMode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("forgot");
                        setAuthError("");
                        setAuthSuccess("");
                      }}
                      className="text-xs font-bold text-red-600 hover:underline"
                    >
                      Password irraanfattee?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="border border-stone-300 p-3 rounded-xl w-full mt-1 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>
            )}

            {authError && (
              <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200 text-center">
                {authError}
              </p>
            )}

            {authSuccess && (
              <p className="text-xs font-bold text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200 text-center">
                {authSuccess}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-emerald-700 text-amber-300 font-extrabold py-3 rounded-xl hover:bg-emerald-800 shadow-md transition"
            >
              {authMode === "login"
                ? "🔐 Seeni (Login)"
                : authMode === "register"
                ? "📝 Galmaa'i (Register)"
                : "📧 Linkii Deebisaa Ergi"}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-stone-200 text-center text-xs text-zinc-600">
            {authMode === "login" ? (
              <p>
                Akkaawuntii hin qabduu?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  className="font-extrabold text-emerald-700 hover:underline"
                >
                  Asitti Galmaa&apos;i (Register)
                </button>
              </p>
            ) : (
              <p>
                Duraan akkaawuntii qabdaa?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  className="font-extrabold text-emerald-700 hover:underline"
                >
                  Gara Seensaa (Login) Deebi&apos;i
                </button>
              </p>
            )}
          </div>
        </div>

        <footer className="text-center text-xs text-zinc-400 py-4">
          © 2026 Oromia School Management System
        </footer>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-stone-100 text-zinc-900 font-sans">
      <div className={`print:hidden ${reportStudent ? "hidden" : ""}`}>
        <div className="h-2.5 w-full flex shadow-sm">
          <div className="w-1/3 bg-red-600"></div>
          <div className="w-1/3 bg-emerald-700"></div>
          <div className="w-1/3 bg-zinc-950"></div>
        </div>

        <header className="bg-gradient-to-r from-zinc-950 via-emerald-950 to-zinc-900 text-white border-b-4 border-amber-400 shadow-xl">
          <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 text-zinc-950 flex items-center justify-center font-black text-2xl shadow-lg border-2 border-red-600">
                OSS
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-amber-400">
                  Oromia School Management System
                </h1>
                <p className="text-stone-300 text-sm">
                  Sirna Bulchiinsa Barnootaa, Qabxii fi Waraqaa Ragaa Ammayyaa
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-zinc-900/80 px-4 py-2 rounded-xl border border-amber-400/50 text-xs text-stone-200 shadow">
                Bara Barnootaa: <strong className="text-amber-400">2019 / 2026</strong>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-xs font-extrabold shadow transition"
              >
                Ba&apos;i (Logout)
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-emerald-700 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Barattoota Waliigalaa
                </p>
                <p className="text-3xl font-black text-zinc-900 mt-1">{totalStudents}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-2xl">
                🎓
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-amber-500 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Giddu-galeessa Qabxii
                </p>
                <p className="text-3xl font-black text-zinc-900 mt-1">{averageScore}%</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl">
                📊
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-red-600 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Barataa Qabxii Olaanaa
                </p>
                <p className="text-lg font-black text-zinc-900 mt-1 truncate max-w-[180px]">
                  {topStudent ? topStudent.name : "—"}
                </p>
                {topStudent && (
                  <p className="text-xs font-bold text-red-600">
                    Qabxii: {topStudent.score}% (Kutaa {topStudent.grade})
                  </p>
                )}
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-100 text-red-700 flex items-center justify-center text-2xl">
                🏆
              </div>
            </div>
          </div>

          <section className="bg-white p-6 rounded-2xl shadow-md border border-stone-200">
            <h2 className="text-lg font-extrabold text-zinc-900 mb-4 flex items-center gap-2">
              <span className="w-2.5 h-6 bg-red-600 rounded-full"></span>
              Barataa Haaraa fi Qabxii Galmeessi
            </h2>
            <form
              onSubmit={handleAddStudent}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3"
            >
              <input
                type="text"
                placeholder="Maqaa Guutuu Barataa"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="border border-stone-300 p-2.5 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none md:col-span-2"
              />
              <select
                value={newGrade}
                onChange={(e) => setNewGrade(e.target.value)}
                className="border border-stone-300 p-2.5 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
              >
                <option value="9">Kutaa 9</option>
                <option value="10">Kutaa 10</option>
                <option value="11">Kutaa 11</option>
                <option value="12">Kutaa 12</option>
              </select>
              <input
                type="number"
                placeholder="Afaan Oromoo"
                min="0"
                max="100"
                required
                value={newOromo}
                onChange={(e) => setNewOromo(e.target.value)}
                className="border border-stone-300 p-2.5 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
              />
              <input
                type="number"
                placeholder="English"
                min="0"
                max="100"
                required
                value={newEnglish}
                onChange={(e) => setNewEnglish(e.target.value)}
                className="border border-stone-300 p-2.5 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
              />
              <input
                type="number"
                placeholder="Herrega (Math)"
                min="0"
                max="100"
                required
                value={newMath}
                onChange={(e) => setNewMath(e.target.value)}
                className="border border-stone-300 p-2.5 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
              />
              <input
                type="number"
                placeholder="Saayinsii"
                min="0"
                max="100"
                required
                value={newScience}
                onChange={(e) => setNewScience(e.target.value)}
                className="border border-stone-300 p-2.5 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none md:col-span-2"
              />
              <button
                type="submit"
                className="bg-emerald-700 text-amber-300 font-extrabold py-2.5 px-6 rounded-xl hover:bg-emerald-800 border border-amber-400/40 shadow-md transition md:col-span-4"
              >
                + Barataa fi Qabxii Galmeessi
              </button>
            </form>
          </section>

          <section className="bg-white p-6 rounded-2xl shadow-md border border-stone-200">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
              <h2 className="text-lg font-extrabold text-zinc-900 flex items-center gap-2">
                <span className="w-2.5 h-6 bg-amber-500 rounded-full"></span>
                Tarree Barattootaa fi Qabxii
              </h2>
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <input
                  type="text"
                  placeholder="🔍 Maqaa barataatiin barbaadi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border border-stone-300 px-4 py-2 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none text-sm"
                />
                <select
                  value={selectedGradeFilter}
                  onChange={(e) => handleFilterChange(e.target.value)}
                  className="border border-stone-300 px-4 py-2 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none text-sm"
                >
                  <option value="All">Kutaa Hunda</option>
                  <option value="9">Kutaa 9</option>
                  <option value="10">Kutaa 10</option>
                  <option value="11">Kutaa 11</option>
                  <option value="12">Kutaa 12</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p className="text-center py-10 text-zinc-400">Fe&apos;amaa jira...</p>
            ) : filteredStudents.length === 0 ? (
              <p className="text-center py-10 text-zinc-400">Barataan argame hin jiru.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-stone-200">
                <table className="w-full border-collapse text-sm">
                  <thead className="bg-zinc-950 text-amber-400 border-b-2 border-red-600">
                    <tr>
                      <th className="p-3.5 text-left">Maqaa Barataa</th>
                      <th className="p-3.5 text-left">Kutaa</th>
                      <th className="p-3.5 text-left">Average</th>
                      <th className="p-3.5 text-left">Sadarkaa (Rank)</th>
                      <th className="p-3.5 text-center">Gocha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {filteredStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-amber-50/40 transition">
                        <td className="p-3.5 font-bold text-zinc-900">{student.name}</td>
                        <td className="p-3.5">
                          <span className="bg-zinc-900 text-amber-300 px-2.5 py-1 rounded-lg text-xs font-semibold">
                            Kutaa {student.grade}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                              student.score >= 85
                                ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                                : student.score >= 50
                                ? "bg-amber-100 text-amber-900 border border-amber-300"
                                : "bg-red-100 text-red-900 border border-red-300"
                            }`}
                          >
                            {student.score}%
                          </span>
                        </td>
                        <td className="p-3.5 font-extrabold text-zinc-800">
                          {getStudentRank(student)}
                        </td>
                        <td className="p-3.5 flex justify-center gap-2">
                          <button
                            onClick={() => setReportStudent(student)}
                            className="bg-emerald-700 text-amber-300 px-3.5 py-1.5 rounded-lg hover:bg-emerald-800 text-xs font-bold shadow-sm transition"
                          >
                            📄 Report Card
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(student.id)}
                            className="bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 text-xs font-bold transition"
                          >
                            Haqi
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* REPORT CARD MODAL */}
      {reportStudent && (
        <div className="fixed inset-0 bg-zinc-950/75 backdrop-blur-sm flex items-center justify-center p-4 z-50 print:static print:bg-white print:p-0">
          <div className="bg-white p-8 rounded-2xl max-w-2xl w-full shadow-2xl border-4 border-double border-emerald-800 print:shadow-none">
            <div className="h-2 w-full flex mb-4 rounded overflow-hidden">
              <div className="w-1/3 bg-red-600"></div>
              <div className="w-1/3 bg-emerald-700"></div>
              <div className="w-1/3 bg-zinc-950"></div>
            </div>

            <div className="text-center border-b-2 border-amber-500 pb-4 mb-6">
              <div className="inline-block bg-zinc-950 text-amber-400 px-3 py-1 rounded-full text-xs font-bold mb-2">
                OROMIA EDUCATION BUREAU
              </div>
              <h2 className="text-2xl font-black text-emerald-950 uppercase">
                Biiroo Barnootaa Oromiyaa
              </h2>
              <p className="text-sm font-semibold text-zinc-600">
                Waraqaa Ragaa Qabxii Barataa (Official Student Report Card)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6 text-sm bg-stone-50 p-4 rounded-xl border border-stone-200">
              <div>
                <span className="text-zinc-500">Maqaa Barataa: </span>
                <strong className="text-zinc-950">{reportStudent.name}</strong>
              </div>
              <div>
                <span className="text-zinc-500">Kutaa: </span>
                <strong className="text-zinc-950">Kutaa {reportStudent.grade}</strong>
              </div>
              <div>
                <span className="text-zinc-500">Bara Barnootaa: </span>
                <strong className="text-zinc-950">2019 / 2026</strong>
              </div>
              <div>
                <span className="text-zinc-500">Sadarkaa (Rank): </span>
                <strong className="text-red-600 text-base font-black">
                  {getStudentRank(reportStudent)}
                </strong>
              </div>
            </div>

            <table className="w-full border-collapse border border-stone-300 text-sm mb-6">
              <thead className="bg-zinc-950 text-amber-400">
                <tr>
                  <th className="border border-stone-300 p-2.5 text-left">Gosa Barnootaa</th>
                  <th className="border border-stone-300 p-2.5 text-center">Qabxii (100%)</th>
                  <th className="border border-stone-300 p-2.5 text-center">Sadarkaa</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "Afaan Oromoo", val: reportStudent.afaan_oromoo || 0 },
                  { label: "English", val: reportStudent.english || 0 },
                  { label: "Herrega (Mathematics)", val: reportStudent.math || 0 },
                  { label: "Saayinsii (Science)", val: reportStudent.science || 0 },
                ].map((sub) => (
                  <tr key={sub.label}>
                    <td className="border border-stone-300 p-2.5 font-medium">{sub.label}</td>
                    <td className="border border-stone-300 p-2.5 text-center font-semibold">{sub.val}</td>
                    <td className="border border-stone-300 p-2.5 text-center font-bold">
                      {sub.val >= 90 ? "A" : sub.val >= 80 ? "B" : sub.val >= 60 ? "C" : "D"}
                    </td>
                  </tr>
                ))}
                <tr className="bg-stone-100 font-bold">
                  <td className="border border-stone-300 p-2.5">Ida&apos;ama (Total)</td>
                  <td className="border border-stone-300 p-2.5 text-center" colSpan={2}>
                    {(reportStudent.afaan_oromoo || 0) +
                      (reportStudent.english || 0) +
                      (reportStudent.math || 0) +
                      (reportStudent.science || 0)}{" "}
                    / 400
                  </td>
                </tr>
                <tr className="bg-emerald-50 font-black text-emerald-950">
                  <td className="border border-stone-300 p-2.5">Giddu-galeessa (Average)</td>
                  <td className="border border-stone-300 p-2.5 text-center" colSpan={2}>
                    {reportStudent.score}% —{" "}
                    {reportStudent.score >= 50 ? "DARBEERA (PASSED)" : "KUFEERA (FAILED)"}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="flex justify-between text-xs text-zinc-600 pt-6 pb-4">
              <div className="border-t border-zinc-400 pt-1 w-44 text-center">
                Mallattoo Barsiisaa
              </div>
              <div className="border-t border-zinc-400 pt-1 w-44 text-center">
                Chaappaa Mana Barumsaa
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t print:hidden">
              <button
                onClick={() => setReportStudent(null)}
                className="px-4 py-2 border border-stone-300 rounded-xl hover:bg-stone-100 text-sm font-bold"
              >
                Cufi (Close)
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 bg-emerald-700 text-amber-300 rounded-xl hover:bg-emerald-800 text-sm font-extrabold shadow"
              >
                🖨️ PDF / Maxxansi (Print)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
