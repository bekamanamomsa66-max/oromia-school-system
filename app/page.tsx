 "use client";

import { useState, type FormEvent } from "react";

type Person = { id: string; role: "Student" | "Teacher"; name: string; level: string; info: string };

const initialList: Person[] = [
  { id: "OSS-01", role: "Student", name: "Bontu Tadesse", level: "High School", info: "Grade 11 • 92%" },
  { id: "OSS-02", role: "Student", name: "Chala Bekele", level: "Primary", info: "Grade 6 • 78%" },
  { id: "TCH-01", role: "Teacher", name: "Abebe Kebede", level: "High School", info: "Mathematics" },
];

export default function Page() {
  const [om, setOm] = useState(false);
  const [list, setList] = useState<Person[]>(initialList);
  const [tab, setTab] = useState<"Student" | "Teacher">("Student");
  const [name, setName] = useState("");
  const [level, setLevel] = useState("Primary");
  const [info, setInfo] = useState("");

  const addPerson = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !info.trim()) return;
    const prefix = tab === "Student" ? "OSS" : "TCH";
    setList([{ id: `${prefix}-0${list.length + 1}`, role: tab, name, level, info }, ...list]);
    setName("");
    setInfo("");
  };

  const studentCount = list.filter((p) => p.role === "Student").length;
  const teacherCount = list.filter((p) => p.role === "Teacher").length;

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex justify-between items-center bg-emerald-900 text-white p-4 rounded">
          <h1 className="font-bold">Oromia School System (KG - 12)</h1>
          <button type="button" onClick={() => setOm(!om)} className="bg-amber-400 text-black px-3 py-1 rounded text-xs font-bold">
            {om ? "English" : "Afaan Oromoo"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="bg-white p-3 rounded shadow-sm font-bold">
            <span className="text-xs text-slate-500 block">{om ? "Barattoota" : "Students"}</span>
            <span className="text-xl text-emerald-800">{studentCount}</span>
          </div>
          <div className="bg-white p-3 rounded shadow-sm font-bold">
            <span className="text-xs text-slate-500 block">{om ? "Barsiisota" : "Teachers"}</span>
            <span className="text-xl text-blue-800">{teacherCount}</span>
          </div>
        </div>

        <div className="flex gap-2">
          {(["Student", "Teacher"] as const).map((role) => (
            <button key={role} type="button" onClick={() => setTab(role)} className={`px-4 py-1.5 rounded text-sm font-bold ${tab === role ? "bg-emerald-800 text-white" : "bg-white"}`}>
              {role === "Student" ? (om ? "Barattoota" : "Students") : (om ? "Barsiisota" : "Teachers")}
            </button>
          ))}
        </div>

        <form onSubmit={addPerson} className="bg-white p-3 rounded shadow-sm flex flex-wrap gap-2">
          <input placeholder={om ? "Maqaa Guutuu" : "Full Name"} value={name} onChange={(e) => setName(e.target.value)} className="border p-2 rounded flex-1 text-sm" required />
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="border p-2 rounded text-sm">
            <option value="KG">KG</option>
            <option value="Primary">Primary</option>
            <option value="High School">High School</option>
          </select>
          <input placeholder={tab === "Student" ? (om ? "Kutaa fi Qabxii" : "Grade & Score") : (om ? "Gosa Barnootaa" : "Subject")} value={info} onChange={(e) => setInfo(e.target.value)} className="border p-2 rounded flex-1 text-sm" required />
          <button type="submit" className="bg-emerald-800 text-white px-4 py-2 rounded text-sm font-bold">{om ? "+ Galmeessi" : "+ Add"}</button>
        </form>

        <table className="w-full bg-white rounded shadow-sm text-left text-sm">
          <thead className="bg-slate-200">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">{om ? "Maqaa" : "Name"}</th>
              <th className="p-3">{om ? "Sadarkaa" : "Level"}</th>
              <th className="p-3">{om ? "Odeeffannoo" : "Details"}</th>
              <th className="p-3">Print</th>
            </tr>
          </thead>
          <tbody>
            {list.filter((p) => p.role === tab).map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3 font-bold text-emerald-800">{p.id}</td>
                <td className="p-3">{p.name}</td>
                <td className="p-3">{p.level}</td>
                <td className="p-3">{p.info}</td>
                <td className="p-3"><button type="button" onClick={() => window.print()} className="underline text-xs font-bold">{om ? "Maxxansi" : "Print"}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
