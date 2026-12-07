 "use client";

import { useState, type FormEvent } from "react";

interface Student {
  id: string;
  name: string;
  level: string;
  grade: string;
  score: number;
  paid: boolean;
}

const initialStudents: Student[] = [
  { id: "OSS-01", name: "Bontu Tadesse", level: "High School", grade: "Grade 11", score: 92, paid: true },
  { id: "OSS-02", name: "Chala Bekele", level: "Primary", grade: "Grade 6", score: 78, paid: false },
  { id: "OSS-03", name: "Sifan Gemechu", level: "KG", grade: "KG-2", score: 95, paid: true },
];

export default function Page() {
  const [om, setOm] = useState(false);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [name, setName] = useState("");
  const [level, setLevel] = useState("Primary");
  const [grade, setGrade] = useState("");
  const [score, setScore] = useState("");

  const addStudent = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !grade.trim()) return;
    setStudents([{ id: `OSS-0${students.length + 1}`, name, level, grade, score: Number(score) || 0, paid: false }, ...students]);
    setName("");
    setGrade("");
    setScore("");
  };

  const togglePaid = (id: string) => {
    setStudents(students.map((s) => (s.id === id ? { ...s, paid: !s.paid } : s)));
  };

  const visible = students.filter(
    (s) => (filter === "All" || s.level === filter) && s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex items-center justify-between bg-emerald-900 text-white p-4 rounded">
          <h1 className="text-lg font-bold">Oromia School System (KG - 12)</h1>
          <button type="button" onClick={() => setOm(!om)} className="bg-amber-400 text-black px-3 py-1 rounded text-xs font-bold">
            {om ? "English" : "Afaan Oromoo"}
          </button>
        </div>

        <form onSubmit={addStudent} className="bg-white p-4 rounded shadow-sm flex flex-wrap gap-2">
          <input placeholder={om ? "Maqaa Barataa" : "Student Name"} value={name} onChange={(e) => setName(e.target.value)} className="border p-2 rounded flex-1" required />
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="border p-2 rounded">
            <option value="KG">KG</option>
            <option value="Primary">Primary</option>
            <option value="High School">High School</option>
          </select>
          <input placeholder={om ? "Kutaa" : "Grade"} value={grade} onChange={(e) => setGrade(e.target.value)} className="border p-2 rounded w-28" required />
          <input type="number" placeholder={om ? "Qabxii" : "Score"} value={score} onChange={(e) => setScore(e.target.value)} className="border p-2 rounded w-24" />
          <button type="submit" className="bg-emerald-800 text-white px-4 py-2 rounded font-bold">{om ? "+ Galmeessi" : "+ Add"}</button>
        </form>

        <div className="flex flex-wrap gap-2 justify-between bg-white p-3 rounded shadow-sm">
          <input placeholder={om ? "Barbaadi..." : "Search..."} value={search} onChange={(e) => setSearch(e.target.value)} className="border p-1.5 rounded text-sm flex-1" />
          <div className="flex gap-1">
            {["All", "KG", "Primary", "High School"].map((lvl) => (
              <button type="button" key={lvl} onClick={() => setFilter(lvl)} className={`px-3 py-1 rounded text-xs font-bold ${filter === lvl ? "bg-emerald-800 text-white" : "bg-slate-200"}`}>
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <table className="w-full bg-white rounded shadow-sm text-left text-sm overflow-hidden">
          <thead className="bg-slate-200">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">{om ? "Maqaa" : "Name"}</th>
              <th className="p-3">{om ? "Sadarkaa" : "Level"}</th>
              <th className="p-3">{om ? "Qabxii" : "Score"}</th>
              <th className="p-3">{om ? "Kaffaltii" : "Fee"}</th>
              <th className="p-3">Print</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((s) => (
              <tr key={s.id} className="border-t">
                <td className="p-3 font-bold text-emerald-800">{s.id}</td>
                <td className="p-3">{s.name}</td>
                <td className="p-3">{s.level} ({s.grade})</td>
                <td className="p-3 font-bold">{s.score}%</td>
                <td className="p-3">
                  <button type="button" onClick={() => togglePaid(s.id)} className={`px-2 py-0.5 rounded text-xs font-bold ${s.paid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                    {s.paid ? (om ? "Kaffaleera" : "Paid") : (om ? "Hin Kaffalle" : "Unpaid")}
                  </button>
                </td>
                <td className="p-3">
                  <button type="button" onClick={() => window.print()} className="text-emerald-800 underline font-bold text-xs">
                    {om ? "Maxxansi" : "Print"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
