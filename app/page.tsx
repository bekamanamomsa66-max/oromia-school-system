 "use client";

import { useState, type FormEvent } from "react";

type Person = { id: string; role: "Student" | "Teacher"; name: string; level: string; info: string; paid: boolean };

const initialList: Person[] = [
  { id: "OSS-01", role: "Student", name: "Bontu Tadesse", level: "High School", info: "Grade 11 • 92%", paid: true },
  { id: "OSS-02", role: "Student", name: "Chala Bekele", level: "Primary", info: "Grade 6 • 78%", paid: false },
  { id: "TCH-01", role: "Teacher", name: "Abebe Kebede", level: "High School", info: "Mathematics", paid: true },
];

export default function Page() {
  const [om, setOm] = useState(false);
  const [list, setList] = useState<Person[]>(initialList);
  const [tab, setTab] = useState<"Student" | "Teacher">("Student");
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [level, setLevel] = useState("Primary");
  const [info, setInfo] = useState("");

  const addPerson = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !info.trim()) return;
    const prefix = tab === "Student" ? "OSS" : "TCH";
    setList([{ id: `${prefix}-0${list.length + 1}`, role: tab, name, level, info, paid: false }, ...list]);
    setName("");
    setInfo("");
  };

  const togglePaid = (id: string) => {
    setList(list.map((p) => (p.id === id ? { ...p, paid: !p.paid } : p)));
  };

  const visible = list.filter(
    (p) => p.role === tab && (p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex justify-between items-center bg-emerald-900 text-white p-4 rounded">
          <h1 className="font-bold">Oromia School System (KG - 12)</h1>
          <button type="button" onClick={() => setOm(!om)} className="bg-amber-400 text-black px-3 py-1 rounded text-xs font-bold">
            {om ? "English" : "Afaan Oromoo"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="bg-white p-3 rounded shadow-sm font-bold">
            <span className="text-xs text-slate-500 block">{om ? "Barattoota" : "Students"}</span>
            <span className="text-xl text-emerald-800">{list.filter((p) => p.role === "Student").length}</span>
          </div>
          <div className="bg-white p-3 rounded shadow-sm font-bold">
            <span className="text-xs text-slate-500 block">{om ? "Barsiisota" : "Teachers"}</span>
            <span className="text-xl text-blue-800">{list.filter((p) => p.role === "Teacher").length}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 justify-between items-center">
          <div className="flex gap-2">
            {(["Student", "Teacher"] as const).map((role) => (
              <button key={role} type="button" onClick={() => setTab(role)} className={`px-4 py-1.5 rounded text-sm font-bold ${tab === role ? "bg-emerald-800 text-white" : "bg-white"}`}>
                {role === "Student" ? (om ? "Barattoota" : "Students") : (om ? "Barsiisota" : "Teachers")}
              </button>
            ))}
          </div>
          <input placeholder={om ? "Maqaa ykn ID barbaadi..." : "Search name or ID..."} value={search} onChange={(e) => setSearch(e.target.value)} className="bg-white border p-1.5 rounded text-sm w-60" />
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
              <th className="p-3">{tab === "Student" ? (om ? "Kaffaltii" : "Fee") : (om ? "Mindaa" : "Salary")}</th>
              <th className="p-3">Print</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3 font-bold text-emerald-800">{p.id}</td>
                <td className="p-3">{p.name}</td>
                <td className="p-3">{p.level}</td>
                <td className="p-3">{p.info}</td>
                <td className="p-3">
                  <button type="button" onClick={() => togglePaid(p.id)} className={`px-2 py-0.5 rounded text-xs font-bold ${p.paid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                    {p.paid ? (om ? "Kaffalameera" : "Paid") : (om ? "Hin Kaffalamne" : "Unpaid")}
                  </button>
                </td>
                <td className="p-3"><button type="button" onClick={() => window.print()} className="underline text-xs font-bold">{om ? "Maxxansi" : "Print"}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
