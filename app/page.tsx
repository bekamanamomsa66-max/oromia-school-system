 "use client";
import { useState, useEffect, FormEvent } from "react";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SUBS = [["Afaan Oromoo", "Afaan Oromo"], ["Herrega", "Math"], ["Ingiliffaa", "English"], ["Baayoolojii", "Biology"], ["Fiiziksii", "Physics"], ["Keemistirii", "Chemistry"], ["Seenaa", "History"], ["Jiogiraafii", "Geography"]] as const;
const L = {
  om: { title: "Mana Barumsaa Oromiyaa", email: "Imeelii", pass: "Jecha Iccitii", login: "Seeni", err: "Dogoggora!", logout: "Ba'i", tabs: ["Daashboordii", "Barattoota", "Barsiisota", "Dareewwan", "Hordoffii", "Qabxii"], passed: "Darban", name: "Maqaa", grade: "Kutaa", add: "Dabali", upd: "Haaromsi", search: "Barbaadi...", edit: "Gulaali", del: "Haqi", pres: "Argamera", abs: "Hafeera", avg: "Avireejii", rank: "Sadarkaa", passTxt: "DARBEERA", failTxt: "KUFEERA", rep: "Gabaasa", print: "Maxxansi", back: "Deebi'i" },
  en: { title: "Oromia School Portal", email: "Email", pass: "Password", login: "Login", err: "Invalid!", logout: "Logout", tabs: ["Dashboard", "Students", "Teachers", "Classes", "Attendance", "Grades"], passed: "Passed", name: "Name", grade: "Grade", add: "Add", upd: "Update", search: "Search...", edit: "Edit", del: "Delete", pres: "Present", abs: "Absent", avg: "Average", rank: "Rank", passTxt: "PASSED", failTxt: "FAILED", rep: "Report", print: "Print", back: "Back" },
};

type Marks = Record<string, number>;
interface Student { id: number; name: string; grade: string; marks: Marks; att?: Record<string, string>; }
const initMarks = (): Marks => Object.fromEntries(SUBS.map(([id]) => [id, 80]));
const avg = (m?: Marks) => (m ? Math.round(SUBS.reduce((a, [id]) => a + (+m[id] || 0), 0) / SUBS.length) : 0);

export default function Home() {
  const [lang, setLang] = useState<"om" | "en">("om");
  const [token, setToken] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("sb_token") || "" : ""));
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState(0);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<string[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [t1, setT1] = useState("");
  const [t2, setT2] = useState("");
  const [marks, setMarks] = useState<Marks>(initMarks());
  const [editId, setEditId] = useState(0);
  const [q, setQ] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [repId, setRepId] = useState(0);
  const [db, setDb] = useState("Ready");

  const t = L[lang], idx = lang === "om" ? 0 : 1;
  const getRank = (st: Student) => {
    const mates = students.filter((x) => x.grade === st.grade).sort((a, b) => avg(b.marks) - avg(a.marks));
    return `${mates.findIndex((x) => x.id === st.id) + 1} / ${mates.length}`;
  };

  useEffect(() => {
    if (!token || !URL || !KEY) return;
    fetch(URL + "/rest/v1/school_records?id=eq.1&select=data", { headers: { apikey: KEY, Authorization: "Bearer " + token } })
      .then((r) => r.json()).then((rows) => { if (rows?.[0]?.data) { setStudents(rows[0].data.students || []); setTeachers(rows[0].data.teachers || []); setClasses(rows[0].data.classes || []); } setDb("Connected"); }).catch(() => setDb("Offline"));
  }, [token]);

  async function login(e: FormEvent) {
    e.preventDefault();
    if (!URL || !KEY) return setErr("URL ykn KEY hin galmoofne!");
    setErr("Seenaa jira...");
    try {
      const r = await fetch(URL + "/auth/v1/token?grant_type=password", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pass }) });
      const d = await r.json();
      if (d.access_token) { setToken(d.access_token); localStorage.setItem("sb_token", d.access_token); setPass(""); setErr(""); }
      else setErr(d.error_description || d.msg || t.err);
    } catch { setErr("Wal-qunnamtiin Supabase dide!"); }
  }

  function save(s: Student[], tch: string[], c: string[]) {
    if (!token || !URL || !KEY) return;
    setDb("Saving...");
    fetch(URL + "/rest/v1/school_records?on_conflict=id", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + token, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ id: 1, data: { students: s, teachers: tch, classes: c } }) })
      .then((r) => setDb(r.ok ? "Saved" : "Error")).catch(() => setDb("Error"));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!t1) return;
    const gr = t2 || classes[0] || "Kutaa 10";
    if (tab === 1) { const n = editId ? students.map((s) => (s.id === editId ? { ...s, name: t1, grade: gr, marks } : s)) : [...students, { id: Date.now(), name: t1, grade: gr, marks, att: {} }]; setStudents(n); save(n, teachers, classes); setEditId(0); }
    else if (tab === 2) { const n = [...teachers, t1]; setTeachers(n); save(students, n, classes); }
    else if (tab === 3) { const n = [...classes, t1]; setClasses(n); save(students, teachers, n); }
    setT1(""); setT2(""); setMarks(initMarks());
  }

  const langBtn = <button type="button" onClick={() => setLang(lang === "om" ? "en" : "om")} style={{ background: "#16A34A", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 4, fontSize: 12 }}>{lang === "om" ? "English" : "Afaan Oromoo"}</button>;

  if (!token) return (
    <form onSubmit={login} style={{ maxWidth: 330, margin: "70px auto", padding: 22, background: "#fff", borderRadius: 10, fontFamily: "sans-serif", borderTop: "4px solid #14532D" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}><h3 style={{ color: "#14532D", margin: 0 }}>{t.title}</h3>{langBtn}</div>
      {err && <p style={{ color: "#DC2626", fontSize: 13 }}>{err}</p>}
      <input type="email" placeholder={t.email} value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%", padding: 9, marginBottom: 10, boxSizing: "border-box" }} required />
      <input type="password" placeholder={t.pass} value={pass} onChange={(e) => setPass(e.target.value)} style={{ width: "100%", padding: 9, marginBottom: 12, boxSizing: "border-box" }} required />
      <button style={{ width: "100%", padding: 10, background: "#14532D", color: "#fff", border: "none", borderRadius: 6 }}>{t.login}</button>
    </form>
  );
  const rep = students.find((s) => s.id === repId);
  if (rep) {
    const a = avg(rep.marks), vals = Object.values(rep.att || {});
    return (
      <div style={{ maxWidth: 480, margin: "20px auto", padding: 22, background: "#fff", border: "2px solid #14532D", borderRadius: 10, fontFamily: "sans-serif" }}>
        <style>{`@media print { button { display: none; } }`}</style>
        <div style={{ display: "flex", justifyContent: "space-between" }}><h3 style={{ color: "#14532D", marginTop: 0 }}>{t.rep}: {rep.name} ({rep.grade})</h3>{langBtn}</div>
        <p style={{ fontSize: 13 }}>{t.pres}: {vals.filter((v) => v === "Argamera").length} | {t.abs}: {vals.filter((v) => v === "Hafeera").length} | <b>{t.rank}: {getRank(rep)}</b></p>
        {SUBS.map((s) => <div key={s[0]} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0" }}><span>{s[idx]}</span><b>{rep.marks?.[s[0]] ?? 0}%</b></div>)}
        <p><b>{t.avg}:</b> {a}% — <b style={{ color: a >= 50 ? "#16A34A" : "#DC2626" }}>{a >= 50 ? t.passTxt : t.failTxt}</b></p>
        <button onClick={() => window.print()} style={{ background: "#14532D", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6, marginRight: 8 }}>{t.print}</button>
        <button onClick={() => setRepId(0)} style={{ background: "#64748B", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6 }}>{t.back}</button>
      </div>
    );
  }

  const list = students.filter((s) => (s.name + s.grade).toLowerCase().includes(q.toLowerCase()));
  return (
    <div style={{ minHeight: "100vh", background: "#F1F5F9", fontFamily: "sans-serif" }}>
      <div style={{ background: "#14532D", color: "#fff", padding: 14 }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <b>{t.title} ({db})</b>
            <div style={{ display: "flex", gap: 6 }}>{langBtn}<button onClick={() => { setToken(""); localStorage.removeItem("sb_token"); }} style={{ background: "#DC2626", color: "#fff", border: "none", padding: "4px 10px", borderRadius: 4 }}>{t.logout}</button></div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {t.tabs.map((m, i) => <button key={m} onClick={() => { setTab(i); setEditId(0); setQ(""); }} style={{ padding: "6px 10px", border: "none", borderRadius: 5, color: "#fff", background: tab === i ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.1)" }}>{m}</button>)}
          </div>
        </div>
      </div>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 14 }}>
        <h3 style={{ color: "#14532D" }}>{t.tabs[tab]}</h3>
        {tab === 0 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
          <div style={{ background: "#fff", padding: 14, borderRadius: 8 }}>{t.tabs[1]}: <b>{students.length}</b></div>
          <div style={{ background: "#fff", padding: 14, borderRadius: 8 }}>{t.tabs[2]}: <b>{teachers.length}</b></div>
          <div style={{ background: "#fff", padding: 14, borderRadius: 8 }}>{t.tabs[3]}: <b>{classes.length}</b></div>
          <div style={{ background: "#fff", padding: 14, borderRadius: 8 }}>{t.passed}: <b>{students.filter((s) => avg(s.marks) >= 50).length}</b></div>
        </div>}
        {(tab === 1 || tab === 2 || tab === 3) && <form onSubmit={submit} style={{ background: "#fff", padding: 12, borderRadius: 8, marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: tab === 1 ? 8 : 0 }}>
            <input placeholder={t.name} value={t1} onChange={(e) => setT1(e.target.value)} style={{ padding: 8, flex: 1, minWidth: 140 }} />
            {tab === 1 && (classes.length > 0 ? (
              <select value={t2 || classes[0]} onChange={(e) => setT2(e.target.value)} style={{ padding: 8, width: 120 }}>
                {classes.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            ) : <input placeholder={t.grade} value={t2} onChange={(e) => setT2(e.target.value)} style={{ padding: 8, width: 100 }} />)}
            <button style={{ background: "#14532D", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6 }}>{editId ? t.upd : t.add}</button>
          </div>
          {tab === 1 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 6 }}>
            {SUBS.map((s) => <label key={s[0]} style={{ fontSize: 11 }}>{s[idx]}<input type="number" min={0} max={100} value={marks[s[0]] ?? 0} onChange={(e) => setMarks({ ...marks, [s[0]]: Math.min(100, Math.max(0, +e.target.value || 0)) })} style={{ width: "100%", padding: 4, boxSizing: "border-box" }} /></label>)}
          </div>}
        </form>}
        {(tab === 1 || tab === 4 || tab === 5) && <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
          <input placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} style={{ padding: 8, flex: 1, minWidth: 160 }} />
          {tab === 4 && <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: 7 }} />}
        </div>}
        {tab === 1 && list.map((s) => <div key={s.id} style={{ background: "#fff", padding: 10, borderRadius: 6, marginBottom: 6, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
          <div><b>{s.name}</b> ({s.grade})</div>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => { setEditId(s.id); setT1(s.name); setT2(s.grade); setMarks(s.marks || initMarks()); }} style={{ background: "#0284C7", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 4 }}>{t.edit}</button>
            <button onClick={() => { const n = students.filter((x) => x.id !== s.id); setStudents(n); save(n, teachers, classes); }} style={{ background: "#DC2626", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 4 }}>{t.del}</button>
          </div>
        </div>)}
        {(tab === 2 ? teachers : tab === 3 ? classes : []).map((item, i) => <div key={i} style={{ background: "#fff", padding: 10, borderRadius: 6, marginBottom: 6, display: "flex", justifyContent: "space-between" }}>
          <span>{item}</span>
          <button onClick={() => { if (tab === 2) { const n = teachers.filter((_, k) => k !== i); setTeachers(n); save(students, n, classes); } else { const n = classes.filter((_, k) => k !== i); setClasses(n); save(students, teachers, n); } }} style={{ background: "#DC2626", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 4 }}>{t.del}</button>
        </div>)}
        {tab === 4 && list.map((s) => { const st = s.att?.[date] || ""; return <div key={s.id} style={{ background: "#fff", padding: 10, borderRadius: 6, marginBottom: 6, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
          <div><b>{s.name}</b> ({s.grade})</div>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => { const n = students.map((x) => x.id === s.id ? { ...x, att: { ...(x.att || {}), [date]: "Argamera" } } : x); setStudents(n); save(n, teachers, classes); }} style={{ background: st === "Argamera" ? "#16A34A" : "#E2E8F0", color: st === "Argamera" ? "#fff" : "#000", border: "none", padding: "4px 10px", borderRadius: 4 }}>{t.pres}</button>
            <button onClick={() => { const n = students.map((x) => x.id === s.id ? { ...x, att: { ...(x.att || {}), [date]: "Hafeera" } } : x); setStudents(n); save(n, teachers, classes); }} style={{ background: st === "Hafeera" ? "#DC2626" : "#E2E8F0", color: st === "Hafeera" ? "#fff" : "#000", border: "none", padding: "4px 10px", borderRadius: 4 }}>{t.abs}</button>
          </div>
        </div>; })}
        {tab === 5 && list.map((s) => { const a = avg(s.marks); return <div key={s.id} style={{ background: "#fff", padding: 10, borderRadius: 6, marginBottom: 6, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
          <div><b>{s.name}</b> ({s.grade}) — {t.avg}: <b>{a}%</b> | {t.rank}: <b>{getRank(s)}</b> (<b style={{ color: a >= 50 ? "#16A34A" : "#DC2626" }}>{a >= 50 ? t.passTxt : t.failTxt}</b>)</div>
          <button onClick={() => setRepId(s.id)} style={{ background: "#14532D", color: "#fff", border: "none", padding: "5px 10px", borderRadius: 4 }}>{t.rep}</button>
        </div>; })}
      </div>
    </div>
  );
}
