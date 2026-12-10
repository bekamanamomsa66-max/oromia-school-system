 "use client";
import { useState, useEffect, useSyncExternalStore, FormEvent, ChangeEvent } from "react";
import Image from "next/image";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const DEF_SUBS = ["Afaan Oromo", "Mathematics", "English", "Biology", "Physics", "Chemistry", "History", "Geography"];

const TXT = {
  en: {
    tabs: ["Dashboard", "Students", "Teachers", "Classes", "Attendance", "Grades", "Fees", "Settings"],
    in: "Sign In", out: "Sign Out", q: "Search students...", st: "Total Students", tc: "Total Teachers", ps: "Passed Students",
    ok: "PASSED", no: "FAILED", fee: "Fees Collected", nm: "Full Name", gr: "Grade", add: "Add New",
    up: "Update", ed: "Edit", del: "Delete", pr: "Present", ab: "Absent", un: "Unmarked",
    rep: "Report Card", em: "Edit Marks", sm: "Save Marks", cn: "Cancel", bal: "Balance",
    tot: "Total Fee", pd: "Paid", rcp: "Receipt", prt: "Print", bk: "Back", br: "School Branding",
    sb: "Save Branding", stf: "Staff Access", as: "Add Staff", rm: "Remove", avg: "Avg", rk: "Rank",
    all: "All Classes", csv: "Export CSV", subTitle: "Manage Subjects", subPh: "Subject Name (e.g. Civics)"
  },
  om: {
    tabs: ["Daashboordii", "Barattoota", "Barsiisota", "Kutaalee", "Hordoffii", "Qabxii", "Kaffaltii", "Qindaa'ina"],
    in: "Seeni", out: "Ba'i", q: "Barataa barbaadi...", st: "Baay'ina Barattootaa", tc: "Baay'ina Barsiisotaa", ps: "Kan Darban",
    ok: "DARBEERA", no: "KUFEERA", fee: "Kaffaltii Walitti Qabame", nm: "Maqaa Guutuu", gr: "Kutaa", add: "Dabali",
    up: "Haaromsuu", ed: "Gulaali", del: "Haqi", pr: "Argamera", ab: "Hafeera", un: "Hin Guutamne",
    rep: "Kaardii Qabxii", em: "Qabxii Guuti", sm: "Ol-kaa'i", cn: "Dhiisi", bal: "Haftee",
    tot: "Waliigala", pd: "Kan Kaffalame", rcp: "Nagahee", prt: "Maxxansi", bk: "Deebi'i", br: "Eenyummaa Mana Barumsaa",
    sb: "Ol-kaa'i", stf: "Hojjettoota", as: "Hojjetaa Dabali", rm: "Haqi", avg: "Giddugaleessa", rk: "Sadarkaa",
    all: "Kutaalee Hunda", csv: "Excel/CSV Buusi", subTitle: "Gosa Barnootaa Dabali", subPh: "Maqaa Gosa Barnootaa (fkn: Civics)"
  }
};

type Marks = Record<string, number>;
interface Student { id: number; name: string; grade: string; marks: Marks; att?: Record<string, string>; feeTotal?: number; feePaid?: number; }
interface Brand { name: string; motto: string; address: string; logo: string; color: string; }

const DEF: Brand = { name: "Oromia School", motto: "Excellence in Education", address: "Dembi Dolo, Oromia", logo: "", color: "#0F766E" };
const emptySub = () => () => {};

export default function Home() {
  const mounted = useSyncExternalStore(emptySub, () => true, () => false);
  const [lang, setLang] = useState<"en" | "om">("om");
  const t = TXT[lang];
  const [token, setToken] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("sb_token") || "" : ""));
  const [userEmail, setUserEmail] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("sb_email") || "" : ""));
  const [brand, setBrand] = useState<Brand>(() => {
    if (typeof window === "undefined") return DEF;
    try { return { ...DEF, ...JSON.parse(localStorage.getItem("school_brand") || "{}") }; } catch { return DEF; }
  });
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState(0);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<string[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [subs, setSubs] = useState<string[]>([...DEF_SUBS]);
  const [newSub, setNewSub] = useState("");
  const [staff, setStaff] = useState<string[]>([]);
  const [newStaff, setNewStaff] = useState("");
  const [t1, setT1] = useState("");
  const [t2, setT2] = useState("");
  const [marks, setMarks] = useState<Marks>(() => Object.fromEntries(DEF_SUBS.map((s) => [s, 80])));
  const [editId, setEditId] = useState(0);
  const [gEditId, setGEditId] = useState(0);
  const [gMarks, setGMarks] = useState<Marks>({});
  const [q, setQ] = useState("");
  const [gFilter, setGFilter] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [repId, setRepId] = useState(0);
  const [rcptId, setRcptId] = useState(0);
  const [db, setDb] = useState("Ready");

  const initMarks = (): Marks => Object.fromEntries(subs.map((s) => [s, 80]));
  const avg = (m?: Marks) => (m && subs.length ? Math.round(subs.reduce((a, s) => a + (+m[s] || 0), 0) / subs.length) : 0);
  const isTeacher = staff.includes(userEmail.toLowerCase()) && userEmail.toLowerCase() !== "admin@oromiaschool.com";
  const canSee = (i: number) => !isTeacher || i === 0 || i === 4 || i === 5;
  const getRank = (st: Student) => {
    const m = students.filter((x) => x.grade === st.grade).sort((a, b) => avg(b.marks) - avg(a.marks));
    return `${m.findIndex((x) => x.id === st.id) + 1} / ${m.length}`;
  };

  useEffect(() => {
    if (!token || !URL || !KEY) return;
    fetch(`${URL}/rest/v1/school_records?id=eq.1&select=data`, { headers: { apikey: KEY, Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((rows) => {
        if (rows?.[0]?.data) {
          setStudents(rows[0].data.students || []);
          setTeachers(rows[0].data.teachers || []);
          setClasses(rows[0].data.classes || []);
          setStaff(rows[0].data.staff || []);
          if (rows[0].data.subs?.length) setSubs(rows[0].data.subs);
          if (rows[0].data.brand) setBrand({ ...DEF, ...rows[0].data.brand });
        }
        setDb("Connected");
      })
      .catch(() => setDb("Offline"));
  }, [token]);

  async function login(e: FormEvent) {
    e.preventDefault();
    if (!URL || !KEY) return setErr("Missing URL/KEY");
    try {
      const r = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass })
      });
      const d = await r.json();
      if (d.access_token) {
        setToken(d.access_token);
        setUserEmail(email.toLowerCase());
        localStorage.setItem("sb_token", d.access_token);
        localStorage.setItem("sb_email", email.toLowerCase());
        setPass(""); setErr(""); setTab(0);
      } else setErr(d.error_description || d.msg || "Invalid login!");
    } catch { setErr("Connection error!"); }
  }

  function save(s: Student[], tch: string[], c: string[], b: Brand = brand, stf: string[] = staff, sb: string[] = subs) {
    if (!token || !URL || !KEY) return;
    setDb("Saving...");
    localStorage.setItem("school_brand", JSON.stringify(b));
    fetch(`${URL}/rest/v1/school_records?on_conflict=id`, {
      method: "POST",
      headers: { apikey: KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ id: 1, data: { students: s, teachers: tch, classes: c, brand: b, staff: stf, subs: sb } })
    }).then((r) => setDb(r.ok ? "Saved" : "Error")).catch(() => setDb("Error"));
  }

  function onLogo(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 500 * 1024) return alert("Logo max 500KB!");
    const r = new FileReader();
    r.onload = () => { if (typeof r.result === "string") setBrand({ ...brand, logo: r.result }); };
    r.readAsDataURL(f);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!t1 || isTeacher) return;
    const gr = t2 || classes[0] || "Grade 10";
    if (tab === 1) {
      const n = editId ? students.map((s) => (s.id === editId ? { ...s, name: t1, grade: gr, marks } : s)) : [...students, { id: Date.now(), name: t1, grade: gr, marks, att: {}, feeTotal: 0, feePaid: 0 }];
      setStudents(n); save(n, teachers, classes); setEditId(0);
    } else if (tab === 2) {
      const n = [...teachers, t1]; setTeachers(n); save(students, n, classes);
    } else if (tab === 3) {
      const n = [...classes, t1]; setClasses(n); save(students, teachers, n);
    }
    setT1(""); setT2(""); setMarks(initMarks());
  }

  if (!mounted) return null;
  const font = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  const btnPrimary = { background: brand.color, color: "#fff", border: "none", padding: "9px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", boxShadow: "0 1px 2px rgba(0,0,0,0.08)" };
  const btnSoft = { background: "#F1F5F9", color: "#0F172A", border: "1px solid #E2E8F0", padding: "7px 13px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" };
  const btnDanger = { background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA", padding: "7px 13px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" };
  const inp = { width: "100%", padding: "10px 12px", marginBottom: 12, boxSizing: "border-box" as const, border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 14, outline: "none", background: "#fff" };

  if (!token) return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)", fontFamily: font, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ width: "100%", maxWidth: 380, background: "#fff", borderRadius: 16, boxShadow: "0 10px 25px rgba(15,23,42,0.08)", overflow: "hidden", border: "1px solid #E2E8F0" }}>
        <div style={{ background: "#0F172A", color: "#fff", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {brand.logo && <Image src={brand.logo} alt="Logo" width={34} height={34} unoptimized style={{ borderRadius: 8 }} />}
            <div>
              <div style={{ fontWeight: 700, fontSize: 17 }}>{brand.name}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>{brand.motto}</div>
            </div>
          </div>
          <button type="button" onClick={() => setLang(lang === "om" ? "en" : "om")} style={{ background: "#1E293B", color: "#fff", border: "1px solid #334155", padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>{lang === "om" ? "EN" : "OM"}</button>
        </div>
        <form onSubmit={login} style={{ padding: 24 }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 20, color: "#0F172A" }}>{t.in}</h2>
          {err && <div style={{ background: "#FEF2F2", color: "#DC2626", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 12, border: "1px solid #FECACA" }}>{err}</div>}
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={inp} required />
          <input type="password" placeholder="Password" value={pass} onChange={(e) => setPass(e.target.value)} style={inp} required />
          <button style={{ ...btnPrimary, width: "100%", padding: 11, fontSize: 14 }}>{t.in}</button>
        </form>
      </div>
    </div>
  );

  const rep = students.find((s) => s.id === repId);
  if (rep) {
    const a = avg(rep.marks), vals = Object.values(rep.att || {});
    return (
      <div style={{ maxWidth: 520, margin: "24px auto", padding: 28, background: "#fff", border: "1px solid #E2E8F0", borderTop: `6px solid ${brand.color}`, borderRadius: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.05)", fontFamily: font }}>
        <style>{`@media print { button { display: none; } }`}</style>
        <div style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #F1F5F9", paddingBottom: 14, marginBottom: 16 }}>
          {brand.logo && <Image src={brand.logo} alt="Logo" width={46} height={46} unoptimized style={{ borderRadius: 8 }} />}
          <div><b style={{ fontSize: 18, color: "#0F172A" }}>{brand.name}</b><div style={{ fontSize: 12, color: "#64748B" }}>{brand.motto} • {brand.address}</div></div>
        </div>
        <h3 style={{ marginTop: 0, color: "#0F172A" }}>{t.rep}: {rep.name} <span style={{ color: "#64748B", fontWeight: 500 }}>({rep.grade})</span></h3>
        <div style={{ display: "flex", gap: 16, background: "#F8FAFC", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 14 }}>
          <span>{t.pr}: <b style={{ color: "#059669" }}>{vals.filter((v) => v === "Present").length}</b></span>
          <span>{t.ab}: <b style={{ color: "#DC2626" }}>{vals.filter((v) => v === "Absent").length}</b></span>
          <span>{t.rk}: <b style={{ color: brand.color }}>{getRank(rep)}</b></span>
        </div>
        {subs.map((s) => <div key={s} style={{ display: "flex", justifyContent: "space-between", padding: "8px 4px", borderBottom: "1px solid #F1F5F9", fontSize: 14 }}><span style={{ color: "#334155" }}>{s}</span><b style={{ color: "#0F172A" }}>{rep.marks?.[s] ?? 0}%</b></div>)}
        <div style={{ margin: "18px 0", padding: 12, borderRadius: 10, background: a >= 50 ? "#ECFDF5" : "#FEF2F2", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 700, color: "#0F172A" }}>{t.avg}: {a}%</span>
          <b style={{ color: a >= 50 ? "#059669" : "#DC2626" }}>{a >= 50 ? t.ok : t.no}</b>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => window.print()} style={btnPrimary}>{t.prt}</button>
          <button onClick={() => setRepId(0)} style={btnSoft}>{t.bk}</button>
        </div>
      </div>
    );
  }

  const rcpt = students.find((s) => s.id === rcptId);
  if (rcpt) {
    const tot = rcpt.feeTotal || 0, paid = rcpt.feePaid || 0, bal = Math.max(0, tot - paid);
    return (
      <div style={{ maxWidth: 440, margin: "24px auto", padding: 28, background: "#fff", border: "1px solid #E2E8F0", borderTop: `6px solid ${brand.color}`, borderRadius: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.05)", fontFamily: font }}>
        <style>{`@media print { button { display: none; } }`}</style>
        <div style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #F1F5F9", paddingBottom: 14, marginBottom: 16 }}>
          {brand.logo && <Image src={brand.logo} alt="Logo" width={42} height={42} unoptimized style={{ borderRadius: 8 }} />}
          <div><b style={{ fontSize: 17, color: "#0F172A" }}>{brand.name}</b><div style={{ fontSize: 12, color: "#64748B" }}>{t.rcp} • {date}</div></div>
        </div>
        <p style={{ fontSize: 14, color: "#334155" }}><b>{t.nm}:</b> {rcpt.name} ({rcpt.grade})</p>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #F1F5F9" }}><span>{t.tot}:</span><b>{tot.toLocaleString()} ETB</b></div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #F1F5F9" }}><span>{t.pd}:</span><b style={{ color: "#059669" }}>{paid.toLocaleString()} ETB</b></div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #F1F5F9", marginBottom: 18 }}><span>{t.bal}:</span><b style={{ color: bal > 0 ? "#DC2626" : "#059669" }}>{bal.toLocaleString()} ETB</b></div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => window.print()} style={btnPrimary}>{t.prt}</button>
          <button onClick={() => setRcptId(0)} style={btnSoft}>{t.bk}</button>
        </div>
      </div>
    );
  }
  const list = students.filter((s) => (!gFilter || s.grade === gFilter) && (s.name + s.grade).toLowerCase().includes(q.toLowerCase()));
  const totalCollected = students.reduce((a, s) => a + (s.feePaid || 0), 0);
  const card = { background: "#fff", padding: 16, borderRadius: 12, border: "1px solid #E2E8F0", marginBottom: 10, boxShadow: "0 1px 3px rgba(0,0,0,0.03)" };

  function exportCSV() {
    const headers = ["Name", "Grade", ...subs, "Average", "Rank", "Status"];
    const rows = list.map((s) => {
      const a = avg(s.marks);
      return [`"${s.name}"`, `"${s.grade}"`, ...subs.map((sub) => s.marks?.[sub] ?? 0), `${a}%`, `"${getRank(s)}"`, a >= 50 ? "PASSED" : "FAILED"].join(",");
    });
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = window.URL.createObjectURL(blob);
    a.download = `${gFilter || "All_Classes"}_Grades_${date}.csv`;
    a.click();
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: font, color: "#0F172A" }}>
      <header style={{ background: "#0F172A", color: "#fff", padding: "12px 16px", position: "sticky", top: 0, zIndex: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          {brand.logo && <Image src={brand.logo} alt="Logo" width={30} height={30} unoptimized style={{ borderRadius: 6 }} />}
          <b style={{ fontSize: 18, letterSpacing: "-0.3px" }}>{brand.name}</b>
          <span style={{ fontSize: 11, background: isTeacher ? "#0284C7" : brand.color, padding: "3px 8px", borderRadius: 99, fontWeight: 600 }}>{isTeacher ? "Teacher" : "Admin"}</span>
          <span style={{ fontSize: 11, color: "#94A3B8" }}>● {db}</span>
          <div style={{ flex: 1, minWidth: 180 }}>
            <input placeholder={`🔍 ${t.q}`} value={q} onChange={(e) => setQ(e.target.value)} style={{ width: "100%", padding: "8px 12px", border: "1px solid #334155", borderRadius: 8, background: "#1E293B", color: "#fff", fontSize: 13, boxSizing: "border-box" }} />
          </div>
          <button onClick={() => setLang(lang === "om" ? "en" : "om")} style={{ background: "#1E293B", color: "#fff", border: "1px solid #334155", padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>{lang === "om" ? "English" : "Afaan Oromoo"}</button>
          <button onClick={() => { setToken(""); localStorage.removeItem("sb_token"); }} style={{ background: "transparent", color: "#CBD5E1", border: "1px solid #334155", padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>{t.out}</button>
        </div>
      </header>

      <nav style={{ background: "#fff", borderBottom: "1px solid #E2E8F0", padding: "8px 16px" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
          {t.tabs.map((m, i) => canSee(i) && (
            <button key={m} onClick={() => { setTab(i); setEditId(0); setGEditId(0); }} style={{ padding: "7px 14px", border: "none", borderRadius: 8, color: tab === i ? "#fff" : "#475569", background: tab === i ? brand.color : "transparent", fontWeight: 600, cursor: "pointer", fontSize: 13 }}>{m}</button>
          ))}
        </div>
      </nav>

      <main style={{ maxWidth: 1040, margin: "0 auto", padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 8, flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>{t.tabs[tab]}</h2>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {tab === 5 && list.length > 0 && <button onClick={exportCSV} style={{ ...btnPrimary, background: "#059669" }}>📥 {t.csv}</button>}
            {[1, 4, 5, 6].includes(tab) && (
              <select value={gFilter} onChange={(e) => setGFilter(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #CBD5E1", background: "#fff", fontSize: 13, fontWeight: 500 }}>
                <option value="">{t.all}</option>
                {Array.from(new Set([...classes, ...students.map((s) => s.grade)])).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
          </div>
        </div>

        {tab === 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
            <div style={{ ...card, borderLeft: `4px solid ${brand.color}` }}><div style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>{t.st}</div><div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>{students.length}</div></div>
            <div style={{ ...card, borderLeft: "4px solid #0284C7" }}><div style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>{t.tc}</div><div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>{teachers.length}</div></div>
            <div style={{ ...card, borderLeft: "4px solid #059669" }}><div style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>{t.ps}</div><div style={{ fontSize: 28, fontWeight: 700, color: "#059669", marginTop: 4 }}>{students.filter((s) => avg(s.marks) >= 50).length}</div></div>
            {!isTeacher && <div style={{ ...card, borderLeft: "4px solid #D97706" }}><div style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>{t.fee}</div><div style={{ fontSize: 24, fontWeight: 700, color: "#D97706", marginTop: 4 }}>{totalCollected.toLocaleString()} ETB</div></div>}
          </div>
        )}

        {!isTeacher && (tab === 1 || tab === 2 || tab === 3) && (
          <form onSubmit={submit} style={card}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: tab === 1 ? 12 : 0 }}>
              <input placeholder={t.nm} value={t1} onChange={(e) => setT1(e.target.value)} style={{ ...inp, marginBottom: 0, flex: 1, minWidth: 160 }} />
              {tab === 1 && (classes.length > 0 ? (
                <select value={t2 || classes[0]} onChange={(e) => setT2(e.target.value)} style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #CBD5E1" }}>{classes.map((c) => <option key={c} value={c}>{c}</option>)}</select>
              ) : (
                <input placeholder={t.gr} value={t2} onChange={(e) => setT2(e.target.value)} style={{ ...inp, marginBottom: 0, width: 110 }} />
              ))}
              <button style={btnPrimary}>{editId ? t.up : t.add}</button>
            </div>
            {tab === 1 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(115px, 1fr))", gap: 8 }}>
                {subs.map((s) => <label key={s} style={{ fontSize: 11, fontWeight: 600, color: "#475569" }}>{s}<input type="number" min={0} max={100} value={marks[s] ?? 0} onChange={(e) => setMarks({ ...marks, [s]: Math.min(100, Math.max(0, +e.target.value || 0)) })} style={{ width: "100%", padding: 6, marginTop: 3, borderRadius: 6, border: "1px solid #CBD5E1", boxSizing: "border-box" }} /></label>)}
              </div>
            )}
          </form>
        )}

        {!isTeacher && tab === 1 && list.map((s) => (
          <div key={s.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div><b style={{ fontSize: 15 }}>{s.name}</b> <span style={{ fontSize: 12, background: "#F1F5F9", padding: "2px 8px", borderRadius: 99, color: "#475569" }}>{s.grade}</span></div>
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={() => { setEditId(s.id); setT1(s.name); setT2(s.grade); setMarks(s.marks || initMarks()); }} style={btnSoft}>{t.ed}</button>
              <button onClick={() => { const n = students.filter((x) => x.id !== s.id); setStudents(n); save(n, teachers, classes); }} style={btnDanger}>{t.del}</button>
            </div>
          </div>
        ))}

        {!isTeacher && (tab === 2 ? teachers : tab === 3 ? classes : []).map((item, i) => (
          <div key={i} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <b>{item}</b>
            <button onClick={() => { const n = tab === 2 ? teachers.filter((x) => x !== item) : classes.filter((x) => x !== item); if (tab === 2) setTeachers(n); else setClasses(n); save(students, tab === 2 ? n : teachers, tab === 3 ? n : classes); }} style={btnDanger}>{t.del}</button>
          </div>
        ))}

        {tab === 4 && (
          <div>
            <div style={{ marginBottom: 12 }}><input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #CBD5E1", background: "#fff" }} /></div>
            {list.map((s) => {
              const st = s.att?.[date];
              const markAtt = (val: string) => { const n = students.map((x) => (x.id === s.id ? { ...x, att: { ...(x.att || {}), [date]: val } } : x)); setStudents(n); save(n, teachers, classes); };
              return (
                <div key={s.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <div><b>{s.name}</b> <span style={{ color: "#64748B", fontSize: 13 }}>({s.grade})</span> • <span style={{ color: st === "Present" ? "#059669" : st === "Absent" ? "#DC2626" : "#64748B", fontWeight: 700, fontSize: 13 }}>{st === "Present" ? t.pr : st === "Absent" ? t.ab : t.un}</span></div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => markAtt("Present")} style={st === "Present" ? { ...btnPrimary, background: "#059669" } : btnSoft}>{t.pr}</button>
                    <button onClick={() => markAtt("Absent")} style={st === "Absent" ? { ...btnPrimary, background: "#DC2626" } : btnDanger}>{t.ab}</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 5 && list.map((s) => {
          const a = avg(s.marks), isEd = gEditId === s.id;
          return (
            <div key={s.id} style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <b>{s.name}</b> <span style={{ color: "#64748B", fontSize: 13 }}>({s.grade})</span> • {t.avg}: <b>{a}%</b> • {t.rk}: <b style={{ color: brand.color }}>{getRank(s)}</b> •{" "}
                  <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 99, fontWeight: 700, background: a >= 50 ? "#ECFDF5" : "#FEF2F2", color: a >= 50 ? "#059669" : "#DC2626" }}>
                    {a >= 50 ? t.ok : t.no}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => { if (isEd) setGEditId(0); else { setGEditId(s.id); setGMarks(s.marks || initMarks()); } }} style={btnSoft}>{isEd ? t.cn : t.em}</button>
                  <button onClick={() => setRepId(s.id)} style={btnPrimary}>{t.rep}</button>
                </div>
              </div>
              {isEd && (
                <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid #F1F5F9" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(115px, 1fr))", gap: 8, marginBottom: 12 }}>
                    {subs.map((sub) => (
                      <label key={sub} style={{ fontSize: 11, fontWeight: 600, color: "#475569" }}>
                        {sub}
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={gMarks[sub] ?? 0}
                          onChange={(e) => setGMarks({ ...gMarks, [sub]: Math.min(100, Math.max(0, +e.target.value || 0)) })}
                          style={{ width: "100%", padding: 6, marginTop: 3, borderRadius: 6, border: "1px solid #CBD5E1", boxSizing: "border-box" }}
                        />
                      </label>
                    ))}
                  </div>
                  <button onClick={() => { const n = students.map((x) => (x.id === s.id ? { ...x, marks: gMarks } : x)); setStudents(n); save(n, teachers, classes); setGEditId(0); }} style={btnPrimary}>{t.sm}</button>
                </div>
              )}
            </div>
          );
        })}

        {!isTeacher && tab === 6 && list.map((s) => {
          const tot = s.feeTotal || 0, paid = s.feePaid || 0, bal = Math.max(0, tot - paid);
          const upFee = (field: "feeTotal" | "feePaid", v: number) => {
            const n = students.map((x) => (x.id === s.id ? { ...x, [field]: Math.max(0, v) } : x));
            setStudents(n);
            save(n, teachers, classes);
          };
          return (
            <div key={s.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div>
                <b>{s.name}</b> <span style={{ color: "#64748B", fontSize: 13 }}>({s.grade})</span>
                <div style={{ fontSize: 12, color: bal > 0 ? "#DC2626" : "#059669", marginTop: 2 }}>
                  {t.bal}: <b>{bal.toLocaleString()} ETB</b>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <label style={{ fontSize: 11, fontWeight: 600 }}>
                  {t.tot}: <input type="number" value={tot} onChange={(e) => upFee("feeTotal", +e.target.value || 0)} style={{ width: 85, padding: 6, borderRadius: 6, border: "1px solid #CBD5E1" }} />
                </label>
                <label style={{ fontSize: 11, fontWeight: 600 }}>
                  {t.pd}: <input type="number" value={paid} onChange={(e) => upFee("feePaid", +e.target.value || 0)} style={{ width: 85, padding: 6, borderRadius: 6, border: "1px solid #CBD5E1" }} />
                </label>
                <button onClick={() => setRcptId(s.id)} style={btnPrimary}>{t.rcp}</button>
              </div>
            </div>
          );
        })}

        {!isTeacher && tab === 7 && (
          <>
            <form onSubmit={(e) => { e.preventDefault(); save(students, teachers, classes, brand, staff, subs); }} style={card}>
              <h4 style={{ marginTop: 0 }}>{t.br}</h4>
              <input placeholder="School Name" value={brand.name} onChange={(e) => setBrand({ ...brand, name: e.target.value })} style={inp} />
              <input placeholder="Motto" value={brand.motto} onChange={(e) => setBrand({ ...brand, motto: e.target.value })} style={inp} />
              <input placeholder="Address" value={brand.address} onChange={(e) => setBrand({ ...brand, address: e.target.value })} style={inp} />
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <input type="color" value={brand.color} onChange={(e) => setBrand({ ...brand, color: e.target.value })} style={{ width: 48, height: 34, padding: 0, border: "none", borderRadius: 6, cursor: "pointer" }} />
                <input type="file" accept="image/*" onChange={onLogo} style={{ fontSize: 12 }} />
              </div>
              <button style={{ ...btnPrimary, width: "100%" }}>{t.sb}</button>
            </form>

            <form onSubmit={(e) => { e.preventDefault(); if (newSub && !subs.includes(newSub)) { const n = [...subs, newSub]; setSubs(n); save(students, teachers, classes, brand, staff, n); setNewSub(""); } }} style={card}>
              <h4 style={{ marginTop: 0 }}>{t.subTitle}</h4>
              <input placeholder={t.subPh} value={newSub} onChange={(e) => setNewSub(e.target.value)} style={inp} />
              <button style={{ ...btnPrimary, width: "100%" }}>{t.add}</button>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12 }}>
                {subs.map((sb) => (
                  <span key={sb} style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", padding: "5px 10px", borderRadius: 8, fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                    <b>{sb}</b>
                    <button type="button" onClick={() => { const n = subs.filter((x) => x !== sb); setSubs(n); save(students, teachers, classes, brand, staff, n); }} style={{ background: "none", border: "none", color: "#DC2626", fontWeight: "bold", cursor: "pointer" }}>✕</button>
                  </span>
                ))}
              </div>
            </form>

            <form onSubmit={(e) => { e.preventDefault(); if (newStaff) { const n = [...staff, newStaff.toLowerCase()]; setStaff(n); save(students, teachers, classes, brand, n, subs); setNewStaff(""); } }} style={card}>
              <h4 style={{ marginTop: 0 }}>{t.stf}</h4>
              <input placeholder="Staff Email" value={newStaff} onChange={(e) => setNewStaff(e.target.value)} style={inp} />
              <button style={{ ...btnPrimary, width: "100%" }}>{t.as}</button>
            </form>

            {staff.map((s) => (
              <div key={s} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <b>{s}</b>
                <button onClick={() => { const n = staff.filter((x) => x !== s); setStaff(n); save(students, teachers, classes, brand, n, subs); }} style={btnDanger}>{t.rm}</button>
              </div>
            ))}
          </>
        )}
      </main>
    </div>
  );
}
