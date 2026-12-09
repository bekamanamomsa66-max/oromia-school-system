 "use client";
import { useState, useEffect, FormEvent } from "react";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SUBS = [["Afaan Oromoo", "Afaan Oromo"], ["Herrega", "Math"], ["Ingiliffaa", "English"], ["Baayoolojii", "Biology"], ["Fiiziksii", "Physics"], ["Keemistirii", "Chemistry"], ["Seenaa", "History"], ["Jiogiraafii", "Geography"]] as const;
const L = {
  om: { title: "Mana Barumsaa Oromiyaa", email: "Imeelii", pass: "Jecha Iccitii", login: "Seeni", err: "Dogoggora!", logout: "Ba'i", tabs: ["Daashboordii", "Barattoota", "Barsiisota", "Dareewwan", "Hordoffii", "Qabxii"], passed: "Darban", name: "Maqaa", grade: "Kutaa", add: "Dabali", upd: "Haaromsi", search: "Barbaadi...", edit: "Gulaali", del: "Haqi", pres: "Argamera", abs: "Hafeera", avg: "Avireejii", rank: "Sadarkaa", passTxt: "DARBEERA", failTxt: "KUFEERA", rep: "Gabaasa", print: "Maxxansi", back: "Deebi'i" },
  en: { title: "Oromia School Portal", email: "Email", pass: "Password", login: "Sign In", err: "Invalid!", logout: "Sign Out", tabs: ["Dashboard", "Students", "Teachers", "Classes", "Attendance", "Grades"], passed: "Passed", name: "Name", grade: "Grade", add: "Add", upd: "Update", search: "Search...", edit: "Edit", del: "Delete", pres: "Present", abs: "Absent", avg: "Average", rank: "Rank", passTxt: "PASSED", failTxt: "FAILED", rep: "Report", print: "Print", back: "Back" },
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
    if (!URL || !KEY) return setErr("URL/KEY missing");
    try {
      const r = await fetch(URL + "/auth/v1/token?grant_type=password", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pass }) });
      const d = await r.json();
      if (d.access_token) { setToken(d.access_token); localStorage.setItem("sb_token", d.access_token); setPass(""); setErr(""); }
      else setErr(d.error_description || d.msg || t.err);
    } catch { setErr("Connection error"); }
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

  const langBtn = <button type="button" onClick={() => setLang(lang === "om" ? "en" : "om")} style={{ background: "transparent", color: "#fff", border: "1px solid #848688", padding: "5px 10px", borderRadius: 4, fontSize: 12, cursor: "pointer" }}>🌐 {lang === "om" ? "EN" : "OM"}</button>;

  if (!token) return (
    <div style={{ minHeight: "100vh", background: "#fff", fontFamily: "Arial, sans-serif", paddingTop: 40 }}>
      <div style={{ background: "#131921", color: "#fff", padding: "12px 20px", maxWidth: 350, margin: "0 auto", borderRadius: "8px 8px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <b style={{ fontSize: 18 }}>amazon<span style={{ color: "#FF9900" }}>.school</span></b>{langBtn}
      </div>
      <form onSubmit={login} style={{ maxWidth: 350, margin: "0 auto", padding: 24, border: "1px solid #DDD", borderRadius: "0 0 8px 8px" }}>
        <h2 style={{ marginTop: 0, fontSize: 22, fontWeight: 500 }}>{t.login}</h2>
        <p style={{ fontSize: 12, color: "#555", marginTop: -8 }}>{t.title}</p>
        {err && <p style={{ color: "#C40000", fontSize: 13, background: "#FFF4F4", padding: 8, border: "1px solid #C40000", borderRadius: 4 }}>{err}</p>}
        <input type="email" placeholder={t.email} value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%", padding: 9, marginBottom: 10, boxSizing: "border-box", border: "1px solid #A6A6A6", borderRadius: 4 }} required />
        <input type="password" placeholder={t.pass} value={pass} onChange={(e) => setPass(e.target.value)} style={{ width: "100%", padding: 9, marginBottom: 14, boxSizing: "border-box", border: "1px solid #A6A6A6", borderRadius: 4 }} required />
        <button style={{ width: "100%", padding: 10, background: "#FFD814", border: "1px solid #FCD200", borderRadius: 8, fontWeight: "bold", cursor: "pointer" }}>{t.login}</button>
      </form>
    </div>
  );
  const rep = students.find((s) => s.id === repId);
  if (rep) {
    const a = avg(rep.marks), vals = Object.values(rep.att || {});
    return (
      <div style={{ maxWidth: 500, margin: "20px auto", padding: 24, background: "#fff", border: "1px solid #DDD", borderTop: "5px solid #FF9900", borderRadius: 8, fontFamily: "Arial, sans-serif" }}>
        <style>{`@media print { button { display: none; } }`}</style>
        <div style={{ display: "flex", justifyContent: "space-between" }}><h3 style={{ marginTop: 0 }}>{t.rep}: {rep.name} ({rep.grade})</h3></div>
        <p style={{ fontSize: 13, background: "#F7FAFA", padding: 8, borderRadius: 4 }}>{t.pres}: <b>{vals.filter((v) => v === "Argamera").length}</b> | {t.abs}: <b>{vals.filter((v) => v === "Hafeera").length}</b> | {t.rank}: <b style={{ color: "#C7511F" }}>{getRank(rep)}</b></p>
        {SUBS.map((s) => <div key={s[0]} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #EEE" }}><span>{s[idx]}</span><b>{rep.marks?.[s[0]] ?? 0}%</b></div>)}
        <p style={{ fontSize: 16 }}><b>{t.avg}:</b> {a}% — <b style={{ color: a >= 50 ? "#067D62" : "#C40000" }}>{a >= 50 ? t.passTxt : t.failTxt}</b></p>
        <button onClick={() => window.print()} style={{ background: "#FFD814", border: "1px solid #FCD200", padding: "8px 16px", borderRadius: 8, marginRight: 8, fontWeight: "bold", cursor: "pointer" }}>{t.print}</button>
        <button onClick={() => setRepId(0)} style={{ background: "#F0F2F2", border: "1px solid #D5D9D9", padding: "8px 16px", borderRadius: 8, cursor: "pointer" }}>{t.back}</button>
      </div>
    );
  }

  const list = students.filter((s) => (s.name + s.grade).toLowerCase().includes(q.toLowerCase()));
  const card: React.CSSProperties = { background: "#fff", padding: 14, borderRadius: 8, border: "1px solid #D5D9D9", marginBottom: 8 };
  const pill = (bg: string, bd: string): React.CSSProperties => ({ background: bg, border: `1px solid ${bd}`, padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: "bold", cursor: "pointer" });

  return (
    <div style={{ minHeight: "100vh", background: "#E3E6E6", fontFamily: "Arial, sans-serif" }}>
      <div style={{ background: "#131921", color: "#fff", padding: "10px 14px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <b style={{ fontSize: 18 }}>amazon<span style={{ color: "#FF9900" }}>.school</span></b>
          <span style={{ fontSize: 11, color: "#CCC" }}>({db})</span>
          <div style={{ flex: 1, display: "flex", minWidth: 180 }}>
            <input placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, padding: 8, border: "none", borderRadius: "4px 0 0 4px", outline: "none" }} />
            <span style={{ background: "#FEBD69", color: "#111", padding: "7px 12px", borderRadius: "0 4px 4px 0", fontWeight: "bold" }}>🔍</span>
          </div>
          {langBtn}
          <button onClick={() => { setToken(""); localStorage.removeItem("sb_token"); }} style={{ background: "transparent", color: "#fff", border: "1px solid #848688", padding: "5px 10px", borderRadius: 4, fontSize: 12, cursor: "pointer" }}>{t.logout}</button>
        </div>
      </div>
      <div style={{ background: "#232F3E", color: "#fff", padding: "6px 14px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
          {t.tabs.map((m, i) => <button key={m} onClick={() => { setTab(i); setEditId(0); }} style={{ padding: "5px 10px", border: tab === i ? "1px solid #fff" : "1px solid transparent", borderRadius: 3, color: "#fff", background: "transparent", cursor: "pointer", fontSize: 13 }}>{m}</button>)}
        </div>
      </div>
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: 14 }}>
        <h3 style={{ color: "#0F1111", marginTop: 4 }}>{t.tabs[tab]}</h3>
        {tab === 0 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
          <div style={card}><div style={{ fontSize: 12, color: "#565959" }}>{t.tabs[1]}</div><b style={{ fontSize: 26 }}>{students.length}</b></div>
          <div style={card}><div style={{ fontSize: 12, color: "#565959" }}>{t.tabs[2]}</div><b style={{ fontSize: 26 }}>{teachers.length}</b></div>
          <div style={card}><div style={{ fontSize: 12, color: "#565959" }}>{t.tabs[3]}</div><b style={{ fontSize: 26 }}>{classes.length}</b></div>
          <div style={card}><div style={{ fontSize: 12, color: "#565959" }}>{t.passed}</div><b style={{ fontSize: 26, color: "#067D62" }}>{students.filter((s) => avg(s.marks) >= 50).length}</b></div>
        </div>}
        {(tab === 1 || tab === 2 || tab === 3) && <form onSubmit={submit} style={card}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: tab === 1 ? 10 : 0 }}>
            <input placeholder={t.name} value={t1} onChange={(e) => setT1(e.target.value)} style={{ padding: 8, flex: 1, minWidth: 150, border: "1px solid #888C8C", borderRadius: 4 }} />
            {tab === 1 && (classes.length > 0 ? <select value={t2 || classes[0]} onChange={(e) => setT2(e.target.value)} style={{ padding: 8, border: "1px solid #888C8C", borderRadius: 4, background: "#F0F2F2" }}>{classes.map((c) => <option key={c} value={c}>{c}</option>)}</select> : <input placeholder={t.grade} value={t2} onChange={(e) => setT2(e.target.value)} style={{ padding: 8, width: 100, border: "1px solid #888C8C", borderRadius: 4 }} />)}
            <button style={pill("#FFD814", "#FCD200")}>{editId ? t.upd : t.add}</button>
          </div>
          {tab === 1 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 6 }}>
            {SUBS.map((s) => <label key={s[0]} style={{ fontSize: 11, color: "#565959" }}>{s[idx]}<input type="number" min={0} max={100} value={marks[s[0]] ?? 0} onChange={(e) => setMarks({ ...marks, [s[0]]: Math.min(100, Math.max(0, +e.target.value || 0)) })} style={{ width: "100%", padding: 5, boxSizing: "border-box", border: "1px solid #888C8C", borderRadius: 4 }} /></label>)}
          </div>}
        </form>}
        {tab === 4 && <div style={{ marginBottom: 10 }}><input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: 7, border: "1px solid #888C8C", borderRadius: 4, background: "#fff" }} /></div>}
        {tab === 1 && list.map((s) => <div key={s.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          <div><b style={{ color: "#007185" }}>{s.name}</b> <span style={{ fontSize: 12, background: "#F0F2F2", padding: "2px 6px", borderRadius: 4 }}>{s.grade}</span></div>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => { setEditId(s.id); setT1(s.name); setT2(s.grade); setMarks(s.marks || initMarks()); }} style={pill("#F0F2F2", "#D5D9D9")}>{t.edit}</button>
            <button onClick={() => { const n = students.filter((x) => x.id !== s.id); setStudents(n); save(n, teachers, classes); }} style={{ ...pill("#FFF4F4", "#C40000"), color: "#C40000" }}>{t.del}</button>
          </div>
        </div>)}
        {(tab === 2 ? teachers : tab === 3 ? classes : []).map((item, i) => <div key={i} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b>{item}</b>
          <button onClick={() => { if (tab === 2) { const n = teachers.filter((_, k) => k !== i); setTeachers(n); save(students, n, classes); } else { const n = classes.filter((_, k) => k !== i); setClasses(n); save(students, teachers, n); } }} style={{ ...pill("#FFF4F4", "#C40000"), color: "#C40000" }}>{t.del}</button>
        </div>)}
        {tab === 4 && list.map((s) => { const st = s.att?.[date] || ""; return <div key={s.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          <div><b>{s.name}</b> ({s.grade})</div>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => { const n = students.map((x) => x.id === s.id ? { ...x, att: { ...(x.att || {}), [date]: "Argamera" } } : x); setStudents(n); save(n, teachers, classes); }} style={{ ...pill(st === "Argamera" ? "#067D62" : "#F0F2F2", "#D5D9D9"), color: st === "Argamera" ? "#fff" : "#000" }}>{t.pres}</button>
            <button onClick={() => { const n = students.map((x) => x.id === s.id ? { ...x, att: { ...(x.att || {}), [date]: "Hafeera" } } : x); setStudents(n); save(n, teachers, classes); }} style={{ ...pill(st === "Hafeera" ? "#C40000" : "#F0F2F2", "#D5D9D9"), color: st === "Hafeera" ? "#fff" : "#000" }}>{t.abs}</button>
          </div>
        </div>; })}
        {tab === 5 && list.map((s) => { const a = avg(s.marks); return <div key={s.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          <div><b style={{ color: "#007185" }}>{s.name}</b> ({s.grade}) — {t.avg}: <b>{a}%</b> | {t.rank}: <b style={{ color: "#C7511F" }}>{getRank(s)}</b> (<b style={{ color: a >= 50 ? "#067D62" : "#C40000" }}>{a >= 50 ? t.passTxt : t.failTxt}</b>)</div>
          <button onClick={() => setRepId(s.id)} style={pill("#FFA41C", "#FF8F00")}>{t.rep}</button>
        </div>; })}
      </div>
    </div>
  );
}
