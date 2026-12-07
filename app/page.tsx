 "use client";

import { useState, useEffect, type FormEvent } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

type Person = { id: number; code: string; role: "Student" | "Teacher"; name: string; level: string; info: string; paid: boolean };

export default function Page() {
  const [om, setOm] = useState(false);
  const [list, setList] = useState<Person[]>([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [tab, setTab] = useState<"Student" | "Teacher">("Student");
  const [name, setName] = useState("");
  const [level, setLevel] = useState("Primary");
  const [info, setInfo] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.from("school_records").select("*").order("id", { ascending: false });
      if (error) setErrorMsg(error.message);
      if (data) setList(data);
    };
    load();
  }, []);

  const addPerson = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const code = `${tab === "Student" ? "OSS" : "TCH"}-0${list.length + 1}`;
    const { data, error } = await supabase
      .from("school_records")
      .insert([{ code, role: tab, name, level, info, paid: false }])
      .select();

    if (error) {
      setErrorMsg(error.message);
      return;
    }
    if (data) setList([data[0], ...list]);
    setName("");
    setInfo("");
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex justify-between items-center bg-emerald-900 text-white p-4 rounded">
          <h1 className="font-bold">Oromia School System (Cloud DB)</h1>
          <button type="button" onClick={() => setOm(!om)} className="bg-amber-400 text-black px-3 py-1 rounded text-xs font-bold">
            {om ? "English" : "Afaan Oromoo"}
          </button>
        </div>

        {/* ERROR DISPLAY BOX */}
        {errorMsg && (
          <div className="bg-red-100 border border-red-400 text-red-800 p-3 rounded text-sm font-bold">
            Error: {errorMsg}
          </div>
        )}

        <form onSubmit={addPerson} className="bg-white p-3 rounded shadow-sm flex flex-wrap gap-2">
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className="border p-2 rounded flex-1 text-sm" required />
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="border p-2 rounded text-sm">
            <option value="KG">KG</option>
            <option value="Primary">Primary</option>
            <option value="High School">High School</option>
          </select>
          <input placeholder="Grade / Subject" value={info} onChange={(e) => setInfo(e.target.value)} className="border p-2 rounded flex-1 text-sm" required />
          <button type="submit" className="bg-emerald-800 text-white px-4 py-2 rounded text-sm font-bold">+ Add</button>
        </form>

        <table className="w-full bg-white rounded shadow-sm text-left text-sm">
          <thead className="bg-slate-200">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Level</th>
              <th className="p-3">Details</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3 font-bold text-emerald-800">{p.code}</td>
                <td className="p-3">{p.name}</td>
                <td className="p-3">{p.level}</td>
                <td className="p-3">{p.info}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
