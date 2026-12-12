 "use client";

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"
);

interface Student {
  id: number;
  name: string;
  grade: string;
  stream: string;
  mark: number;
  status: string;
}

const studyNotes: Record<string, string> = {
  Mathematics: "Algebra, Functions, Trigonometry, and Differential Calculus core formulas for Grade 9–12.",
  Physics: "Newton's Laws of Motion, Work & Energy, Electromagnetism, and Modern Physics principles.",
  Chemistry: "Atomic Structure, Periodic Table, Chemical Bonding, Stoichiometry, and Organic Chemistry.",
  Biology: "Cell Structure, Photosynthesis, Genetics & DNA, Human Physiology, and Ecology.",
  English: "Reading Comprehension, Academic Writing, Tenses, Active/Passive Voice, and Vocabulary.",
  ICT: "Computer Systems, Networking, Databases, Web Development, and Cyber Security basics.",
  Geography: "Map Reading, Climate & Weather, Population Dynamics, and Ethiopian Physical Geography.",
  History: "Ancient Civilizations, Ethiopian History, Battle of Adwa, and Modern World History.",
  Economics: "Microeconomics (Supply & Demand), Macroeconomics (GDP, Inflation), and Fiscal Policy.",
  Business: "Entrepreneurship, Accounting Principles, Marketing, and Business Management.",
  "SAT Prep": "Verbal Reasoning, Quantitative Comparison, Analytical Reading, and Logic Puzzles.",
};

const packages = [
  { id: "g9", grade: "Grade 9", stream: "Regular", subjects: ["Mathematics", "Physics", "Chemistry", "Biology", "English", "ICT"] },
  { id: "g10", grade: "Grade 10", stream: "Regular", subjects: ["Mathematics", "Physics", "Chemistry", "Biology", "Geography", "History"] },
  { id: "g11n", grade: "Grade 11", stream: "Natural Science", subjects: ["Physics", "Chemistry", "Biology", "Mathematics", "English", "ICT"] },
  { id: "g11s", grade: "Grade 11", stream: "Social Science", subjects: ["Economics", "Geography", "History", "Mathematics", "English", "Business"] },
  { id: "g12n", grade: "Grade 12", stream: "Natural Science", subjects: ["Physics", "Chemistry", "Biology", "Mathematics", "SAT Prep", "English"] },
  { id: "g12s", grade: "Grade 12", stream: "Social Science", subjects: ["Economics", "Geography", "History", "Mathematics", "SAT Prep", "English"] },
];

const quizBank = {
  natural: [
    { q: "1. [Biology] Which organelle is known as the powerhouse of the cell?", opts: ["Nucleus", "Mitochondria", "Ribosome"], ans: 1 },
    { q: "2. [Physics] What is the SI unit of electric current?", opts: ["Volt", "Ohm", "Ampere"], ans: 2 },
    { q: "3. [Chemistry] What is the atomic number of Carbon?", opts: ["6", "12", "14"], ans: 0 },
  ],
  social: [
    { q: "1. [Geography] Which river is the longest in Africa?", opts: ["Nile", "Awash", "Congo"], ans: 0 },
    { q: "2. [Economics] Study of individual consumers and firms is called:", opts: ["Macroeconomics", "Microeconomics", "Econometrics"], ans: 1 },
    { q: "3. [History] In which year (E.C) did the Battle of Adwa take place?", opts: ["1888 E.C", "1896 E.C", "1900 E.C"], ans: 0 },
  ],
};
export default function OromiaSchoolSystem() {
  const [page, setPage] = useState<"home" | "packages" | "exams" | "portal">("home");
  const [selectedPkg, setSelectedPkg] = useState("all");
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [quizStream, setQuizStream] = useState<"natural" | "social">("natural");
  const [quizAns, setQuizAns] = useState<Record<number, number>>({});
  const [quizDone, setQuizDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);

  const [students, setStudents] = useState<Student[]>([]);
  const [loadingDb, setLoadingDb] = useState(true);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("Grade 9");
  const [stream, setStream] = useState("Regular");
  const [mark, setMark] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterGrade, setFilterGrade] = useState("All");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editMark, setEditMark] = useState("");

const [reportStudent, setReportStudent] = useState<Student | null>(null);

  useEffect(() => {
    let active = true;
    supabase.from("students").select("*").order("id", { ascending: false }).then(({ data }) => {
      if (active && data) setStudents(data);
      if (active) setLoadingDb(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (page !== "exams" || quizDone) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { setQuizDone(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [page, quizDone]);

  const addStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const score = Math.min(100, Math.max(0, Number(mark) || 0));
    const { data, error } = await supabase
      .from("students")
      .insert([{ name: name.trim(), grade, stream, mark: score, status: "Present" }])
      .select();
    if (!error && data) {
      setStudents([data[0], ...students]);
      setName("");
      setMark("");
    }
  };

  const updateMark = async (id: number) => {
    const newScore = Math.min(100, Math.max(0, Number(editMark) || 0));
    const { error } = await supabase.from("students").update({ mark: newScore }).eq("id", id);
    if (!error) {
      setStudents(students.map((s) => (s.id === id ? { ...s, mark: newScore } : s)));
      setEditingId(null);
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchName = s.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchGrade = filterGrade === "All" || s.grade === filterGrade;
    return matchName && matchGrade;
  });

  const filtered = selectedPkg === "all" ? packages : packages.filter((p) => p.id === selectedPkg);
  const activeQuiz = quizBank[quizStream];
  const quizScore = activeQuiz.filter((item, i) => quizAns[i] === item.ans).length;
  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-slate-200 print:hidden">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setPage("home")}>
            <div className="w-10 h-10 rounded-xl bg-[#1E3A8A] text-amber-400 flex items-center justify-center font-extrabold">OSS</div>
            <div>
              <h1 className="text-lg font-extrabold text-[#0B132B]">Oromia School System</h1>
              <p className="text-[11px] text-slate-500">Learning Today, Leading Tomorrow</p>
            </div>
          </div>
          <nav className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            {(["home", "packages", "exams", "portal"] as const).map((t) => (
              <button key={t} onClick={() => setPage(t)} className={`px-3.5 py-2 rounded-xl ${page === t ? "bg-[#1E3A8A] text-white" : "text-slate-700 hover:bg-slate-100"}`}>
                {t === "home" ? "Home" : t === "packages" ? "Course Packages" : t === "exams" ? "ESSLCE Quiz" : "School Portal"}
              </button>
            ))}
          </nav>
        </div>
      </header>
      {page === "home" && (
        <section className="bg-gradient-to-r from-[#0B132B] via-[#1E3A8A] to-[#1D4ED8] text-white py-16 px-6 border-b-4 border-amber-500">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">
            <div>
              <span className="bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-bold px-3 py-1 rounded-full">Learning Today, Leading Tomorrow</span>
              <h2 className="text-3xl md:text-5xl font-extrabold mt-4 mb-4 leading-tight">Empowering Future Leaders Through Quality Education</h2>
              <p className="text-blue-100 text-sm mb-7">Access Grade 9–12 study notes, timed ESSLCE practice quizzes, and live student records in one unified platform.</p>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setPage("packages")} className="bg-amber-500 text-slate-950 font-bold px-6 py-3 rounded-xl">Select Course Package</button>
                <button onClick={() => setPage("portal")} className="bg-white/10 text-white font-semibold px-6 py-3 rounded-xl border border-white/25">Open School Portal</button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 p-5 rounded-2xl"><p className="text-3xl font-extrabold text-amber-400">50+</p><p className="text-xs text-blue-100">Years Experience</p></div>
              <div className="bg-white/10 p-5 rounded-2xl"><p className="text-3xl font-extrabold text-amber-400">128+</p><p className="text-xs text-blue-100">Qualified Teachers</p></div>
              <div className="bg-white/10 p-5 rounded-2xl"><p className="text-3xl font-extrabold text-amber-400">3,000+</p><p className="text-xs text-blue-100">Active Students</p></div>
              <div className="bg-white/10 p-5 rounded-2xl"><p className="text-3xl font-extrabold text-amber-400">96%</p><p className="text-xs text-blue-100">ESSLCE Passing Rate</p></div>
            </div>
          </div>
        </section>
      )}

      {(page === "home" || page === "packages") && (
        <section className="max-w-7xl mx-auto py-12 px-6 space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <h3 className="text-2xl font-extrabold text-[#0B132B]">Select Course Package &amp; Study Notes</h3>
              <p className="text-xs text-slate-500">Click any subject below to read its concise study notes</p>
            </div>
            <select value={selectedPkg} onChange={(e) => setSelectedPkg(e.target.value)} className="px-4 py-2 bg-white border rounded-xl text-sm font-semibold">
              <option value="all">All Packages (Grade 9–12)</option>
              {packages.map((p) => (<option key={p.id} value={p.id}>{p.grade} ({p.stream})</option>))}
            </select>
          </div>
          {activeNote && (
            <div className="bg-amber-50 border border-amber-300 p-5 rounded-2xl flex justify-between items-start gap-4">
              <div>
                <h4 className="font-bold text-[#0B132B]">{activeNote} — Concise Study Note</h4>
                <p className="text-sm text-slate-700 mt-1">{studyNotes[activeNote]}</p>
              </div>
              <button onClick={() => setActiveNote(null)} className="text-xs font-bold text-red-600">Close ✕</button>
            </div>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((pkg) => (
              <div key={pkg.id} className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-[#1E3A8A]">
                <span className="text-xs font-bold text-[#1E3A8A] bg-blue-50 px-3 py-1 rounded-full">{pkg.stream}</span>
                <h4 className="text-xl font-bold mt-3">{pkg.grade} Package</h4>
                <div className="flex flex-wrap gap-1.5 mt-3 mb-5">
                  {pkg.subjects.map((sub) => (
                    <button key={sub} onClick={() => setActiveNote(sub)} className="text-xs bg-slate-100 hover:bg-amber-100 text-slate-800 px-2.5 py-1 rounded-lg font-medium transition">{sub}</button>
                  ))}
                </div>
                <button onClick={() => { setTimeLeft(300); setQuizDone(false); setQuizAns({}); setPage("exams"); }} className="w-full bg-[#1E3A8A] text-white text-xs font-bold py-3 rounded-xl">Start Timed ESSLCE Quiz →</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {page === "exams" && (
        <section className="max-w-4xl mx-auto py-12 px-6 space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <h2 className="text-2xl font-extrabold">ESSLCE Timed Practice Quiz</h2>
            <div className="flex items-center gap-3">
              <span className={`px-3.5 py-2 rounded-xl text-xs font-extrabold ${timeLeft < 60 ? "bg-red-100 text-red-700" : "bg-slate-900 text-amber-400"}`}>⏱ {mins}:{secs}</span>
              <div className="flex gap-1.5 bg-white p-1 rounded-xl border">
                <button onClick={() => { setQuizStream("natural"); setQuizAns({}); setQuizDone(false); setTimeLeft(300); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${quizStream === "natural" ? "bg-[#1E3A8A] text-white" : "text-slate-700"}`}>Natural</button>
                <button onClick={() => { setQuizStream("social"); setQuizAns({}); setQuizDone(false); setTimeLeft(300); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${quizStream === "social" ? "bg-amber-500 text-slate-950" : "text-slate-700"}`}>Social</button>
              </div>
            </div>
          </div>
          {quizDone && <div className="bg-emerald-100 text-emerald-900 font-bold px-4 py-3 rounded-xl text-sm">Your Score: {quizScore} / {activeQuiz.length}</div>}
          {activeQuiz.map((item, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border">
              <p className="font-bold mb-3">{item.q}</p>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {item.opts.map((opt, oIdx) => (
                  <button key={opt} type="button" disabled={quizDone} onClick={() => setQuizAns({ ...quizAns, [idx]: oIdx })} className={`p-3 rounded-xl text-left text-sm font-semibold border ${quizDone && oIdx === item.ans ? "bg-emerald-100 border-emerald-500" : quizAns[idx] === oIdx ? "bg-blue-100 border-[#1E3A8A]" : "bg-slate-50"}`}>{opt}</button>
                ))}
              </div>
            </div>
          ))}
          <button onClick={() => { if (quizDone) { setQuizAns({}); setQuizDone(false); setTimeLeft(300); } else setQuizDone(true); }} className="bg-[#1E3A8A] text-white font-bold px-6 py-3 rounded-xl text-sm">{quizDone ? "Reset Quiz" : "Submit Quiz"}</button>
        </section>
      )}
      {page === "portal" && (
        <main className="max-w-7xl mx-auto p-6 space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <h2 className="text-xl font-extrabold">School Management Portal</h2>
            <button onClick={() => window.print()} className="bg-amber-500 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl print:hidden">
              Print Report
            </button>
          </div>

          <form onSubmit={addStudent} className="bg-white p-4 rounded-xl shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3 print:hidden">
            <input type="text" required placeholder="Student Full Name" value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 border rounded-xl text-sm" />
            <select value={grade} onChange={(e) => setGrade(e.target.value)} className="px-3 py-2 border rounded-xl text-sm">
              <option>Grade 9</option><option>Grade 10</option><option>Grade 11</option><option>Grade 12</option>
            </select>
            <select value={stream} onChange={(e) => setStream(e.target.value)} className="px-3 py-2 border rounded-xl text-sm">
              <option>Regular</option><option>Natural Science</option><option>Social Science</option>
            </select>
            <input type="number" min={0} max={100} placeholder="Score (0-100)" value={mark} onChange={(e) => setMark(e.target.value)} className="px-3 py-2 border rounded-xl text-sm" />
            <button type="submit" className="bg-[#1E3A8A] text-white font-semibold py-2 rounded-xl text-sm">+ Add Student</button>
          </form>

          <div className="bg-white p-4 rounded-xl shadow-sm flex flex-wrap gap-3 items-center justify-between print:hidden">
            <input
              type="text"
              placeholder="Maqaa barataatiin barbaadi (Search)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border rounded-xl text-sm flex-1 min-w-[220px]"
            />
            <select value={filterGrade} onChange={(e) => setFilterGrade(e.target.value)} className="px-4 py-2 border rounded-xl text-sm font-semibold">
              <option value="All">Kutaa Hunda (All Grades)</option>
              <option value="Grade 9">Grade 9</option>
              <option value="Grade 10">Grade 10</option>
              <option value="Grade 11">Grade 11</option>
              <option value="Grade 12">Grade 12</option>
            </select>
            <span className="text-xs font-bold text-slate-500">Total: {filteredStudents.length}</span>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0B132B] text-white text-xs uppercase">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Grade</th>
                  <th className="p-3">Stream</th>
                  <th className="p-3">Score</th>
                  <th className="p-3">Status</th>
                 
                 <th className="p-3 text-right print:hidden">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loadingDb ? (
                  <tr><td colSpan={6} className="p-4 text-center text-slate-500">Loading students...</td></tr>
                ) : filteredStudents.length === 0 ? (
                  <tr><td colSpan={6} className="p-4 text-center text-slate-500">Barataan barbaadame hin argamne.</td></tr>
                ) : (
                  filteredStudents.map((s) => (
                    <tr key={s.id}>
                      <td className="p-3 font-semibold">{s.name}</td>
                      <td className="p-3">{s.grade}</td>
                      <td className="p-3">{s.stream}</td>
                      <td className="p-3 font-bold text-[#1E3A8A]">
                        {editingId === s.id ? (
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={editMark}
                            onChange={(e) => setEditMark(e.target.value)}
                            className="w-20 px-2 py-1 border rounded-lg text-sm"
                          />
                        ) : (
                          `${s.mark}%`
                        )}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={async () => {
                            const next = s.status === "Present" ? "Absent" : "Present";
                            await supabase.from("students").update({ status: next }).eq("id", s.id);
                            setStudents(students.map((x) => (x.id === s.id ? { ...x, status: next } : x)));
                          }}
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${s.status === "Present" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}
                        >
                          {s.status}
                        </button>
                      </td>
                      <td className="p-3 text-right space-x-3 print:hidden">
                        {editingId === s.id ? (
                          <>
                            <button onClick={() => updateMark(s.id)} className="text-emerald-600 text-xs font-bold">Save</button>
                            <button onClick={() => setEditingId(null)} className="text-slate-500 text-xs font-bold">Cancel</button>
                          </>
                        ) : (
                          <button
                            onClick={() => { setEditingId(s.id); setEditMark(String(s.mark)); }}
                            className="text-blue-600 text-xs font-bold"
                          >
                            Edit
                          </button>
                        )}
                        <button
                          onClick={async () => {
                            await supabase.from("students").delete().eq("id", s.id);
                            setStudents(students.filter((x) => x.id !== s.id));
                          }}
                          className="text-red-600 text-xs font-bold"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      )}
      {reportStudent && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 print:static print:bg-white print:p-0">
          <div className="bg-white max-w-lg w-full rounded-2xl p-8 border-4 border-[#1E3A8A] shadow-2xl space-y-6 print:shadow-none print:max-w-full">
            <div className="flex items-center justify-between border-b-2 border-amber-500 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#1E3A8A] text-amber-400 flex items-center justify-center font-extrabold text-lg">OSS</div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#0B132B]">Oromia School System</h3>
                  <p className="text-xs text-slate-500">Official Student Academic Report Card</p>
                </div>
              </div>
              <span className="text-xs font-bold bg-blue-50 text-[#1E3A8A] px-3 py-1 rounded-full">2026 E.C</span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-xl">
              <div><span className="text-xs text-slate-500 block">Student Name</span><span className="font-bold text-[#0B132B]">{reportStudent.name}</span></div>
              <div><span className="text-xs text-slate-500 block">Grade &amp; Stream</span><span className="font-bold">{reportStudent.grade} ({reportStudent.stream})</span></div>
              <div><span className="text-xs text-slate-500 block">Attendance Status</span><span className="font-bold text-emerald-700">{reportStudent.status}</span></div>
              <div><span className="text-xs text-slate-500 block">Academic Remark</span><span className="font-bold text-[#1E3A8A]">{reportStudent.mark >= 50 ? "PROMOTED (Darbeera)" : "NEEDS SUPPORT"}</span></div>
            </div>

            <div className="border rounded-xl overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#0B132B] text-white text-xs">
                  <tr><th className="p-3">Evaluation</th><th className="p-3">Score</th><th className="p-3">Letter Grade</th></tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3 font-semibold">Overall Average</td>
                    <td className="p-3 font-extrabold text-[#1E3A8A] text-base">{reportStudent.mark}%</td>
                    <td className="p-3 font-extrabold text-amber-600">
                      {reportStudent.mark >= 90 ? "A+" : reportStudent.mark >= 80 ? "A" : reportStudent.mark >= 70 ? "B" : reportStudent.mark >= 50 ? "C" : "F"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex justify-between pt-6 text-xs text-slate-500 border-t">
              <div>Teacher Signature: ______________</div>
              <div>Director Stamp: ______________</div>
            </div>

            <div className="flex justify-end gap-3 print:hidden">
              <button onClick={() => setReportStudent(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">Close</button>
              <button onClick={() => window.print()} className="px-5 py-2 rounded-xl bg-[#1E3A8A] text-white text-xs font-bold">Print Report Card</button>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-[#0B132B] text-slate-300 pt-10 pb-6 px-6 text-xs print:hidden mt-12">
        <div className="max-w-7xl mx-auto grid sm:grid-cols-3 gap-8 pb-8 border-b border-slate-800">
          <div><h4 className="font-extrabold text-white text-base mb-2">Oromia School System</h4><p className="text-slate-400">Learning Today, Leading Tomorrow. Modern Digital Learning &amp; Secondary School Management Portal.</p></div>
          <div><h5 className="font-bold text-white mb-2">Quick Links</h5><ul className="space-y-1.5 text-slate-400"><li><button onClick={() => setPage("home")}>Home</button></li><li><button onClick={() => setPage("packages")}>Course Packages</button></li><li><button onClick={() => setPage("exams")}>ESSLCE Quiz</button></li><li><button onClick={() => setPage("portal")}>School Portal</button></li></ul></div>
          <div><h5 className="font-bold text-white mb-2">Contact Us</h5><p className="text-slate-400">Oromia, Ethiopia</p><p className="text-slate-400 mt-1">+251 57 555 0100</p><p className="text-slate-400 mt-1">info@oromiaschool.edu.et</p></div>
        </div>
        <p className="text-center text-slate-500 pt-5">© 2026 Oromia School System. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
