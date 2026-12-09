 "use client";
import { useState, useEffect, useSyncExternalStore, FormEvent, ChangeEvent } from "react";
import Image from "next/image";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SUBS = ["Afaan Oromo", "Mathematics", "English", "Biology", "Physics", "Chemistry", "History", "Geography"] as const;
const TABS = ["Dashboard", "Students", "Teachers", "Classes", "Attendance", "Grades", "Fees", "Settings"] as const;

type Marks = Record<string, number>;
interface Student { id: number; name: string; grade: string; marks: Marks; att?: Record<string, string>; feeTotal?: number; feePaid?: number; }
interface Brand { name: string; motto: string; address: string; logo: string; color: string; }

const DEF: Brand = { name: "Oromia School", motto: "Excellence in Education", address: "Dembi Dolo, Oromia", logo: "", color: "#FF9900" };
const initMarks = (): Marks => Object.fromEntries(SUBS.map((s) => [s, 80]));
const avg = (m?: Marks) => (m ? Math.round(SUBS.reduce((a, s) => a + (+m[s] || 0), 0) / SUBS.length) : 0);
const emptySub = () => () => {};

export default function Home() {
  const mounted = useSyncExternalStore(emptySub, () => true, () => false);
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
  const [staff, setStaff] = useState<string[]>([]);
  const [newStaff, setNewStaff] = useState("");
  const [t1, setT1] = useState("");
  const [t2, setT2] = useState("");
  const [marks, setMarks] = useState<Marks>(initMarks());
  const [editId, setEditId] = useState(0);
  const [q, setQ] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [repId, setRepId] = useState(0);
  const [rcptId, setRcptId] = useState(0);
  const [db, setDb] = useState("Ready");

  const isTeacher = staff.includes(userEmail.toLowerCase()) && userEmail.toLowerCase() !== "admin@oromiaschool.com";
  const canSee = (i: number) => !isTeacher || i === 0 || i === 4 || i === 5;

  const getRank = (st: Student) => {
    const m = students.filter((x) => x.grade === st.grade).sort((a, b) => avg(b.marks) - avg(a.marks));
    return `${m.findIndex((x) => x.id === st.id) + 1} / ${m.length}`;
  };

  useEffect(() => {
    if (!token || !URL || !KEY) return;
    fetch(URL + "/rest/v1/school_records?id=eq.1&select=data", { headers: { apikey: KEY, Authorization: "Bearer " + token } })
      .then((r) => r.json()).then((rows) => {
        if (rows?.[0]?.data) {
          setStudents(rows[0].data.students || []); setTeachers(rows[0].data.teachers || []);
          setClasses(rows[0].data.classes || []); setStaff(rows[0].data.staff || []);
          if (rows[0].data.brand) setBrand({ ...DEF, ...rows[0].data.brand });
        }
        setDb("Connected");
      }).catch(() => setDb("Offline"));
  }, [token]);
  async function login(e: FormEvent) {
    e.preventDefault();
    if (!URL || !KEY) return setErr("Missing URL/KEY");
    try {
      const r = await fetch(URL + "/auth/v1/token?grant_type=password", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pass }) });
      const d = await r.json();
      if (d.access_token) {
        setToken(d.access_token); setUserEmail(email.toLowerCase());
        localStorage.setItem("sb_token", d.access_token); localStorage.setItem("sb_email", email.toLowerCase());
        setPass(""); setErr(""); setTab(0);
      } else setErr(d.error_description || d.msg || "Invalid login credentials!");
    } catch { setErr("Connection error!"); }
  }

  function save(s: Student[], tch: string[], c: string[], b: Brand = brand, stf: string[] = staff) {
    if (!token || !URL || !KEY) return;
    setDb("Saving...");
    localStorage.setItem("school_brand", JSON.stringify(b));
    fetch(URL + "/rest/v1/school_records?on_conflict=id", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + token, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ id: 1, data: { students: s, teachers: tch, classes: c, brand: b, staff: stf } }) })
      .then((r) => setDb(r.ok ? "Saved" : "Error")).catch(() => setDb("Error"));
  }

  function onLogo(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { if (typeof r.result === "string") setBrand({ ...brand, logo: r.result }); };
    r.readAsDataURL(f);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!t1 || isTeacher) return;
    const gr = t2 || classes[0] || "Grade 10";
    if (tab === 1) { const n = editId ? students.map((s) => (s.id === editId ? { ...s, name: t1, grade: gr, marks } : s)) : [...students, { id: Date.now(), name: t1, grade: gr, marks, att: {}, feeTotal: 0, feePaid: 0 }]; setStudents(n); save(n, teachers, classes); setEditId(0); }
    else if (tab === 2) { const n = [...teachers, t1]; setTeachers(n); save(students, n, classes); }
    else if (tab === 3) { const n = [...classes, t1]; setClasses(n); save(students, teachers, n); }
    setT1(""); setT2(""); setMarks(initMarks());
  }

  if (!mounted) return null;

  if (!token) return (
    <div style={{ minHeight: "100vh", background: "#fff", fontFamily: "Arial, sans-serif", paddingTop: 40 }}>
      <div style={{ background: "#131921", color: "#fff", padding: "12px 20px", maxWidth: 350, margin: "0 auto", borderRadius: "8px 8px 0 0", display: "flex", alignItems: "center", gap: 10 }}>
        {brand.logo && <Image src={brand.logo} alt="Logo" width={26} height={26} unoptimized style={{ borderRadius: 4 }} />}
        <b style={{ fontSize: 17 }}>{brand.name}<span style={{ color: brand.color }}>.portal</span></b>
      </div>
      <form onSubmit={login} style={{ maxWidth: 350, margin: "0 auto", padding: 24, border: "1px solid #DDD", borderRadius: "0 0 8px 8px" }}>
        <h2 style={{ marginTop: 0, fontSize: 22 }}>Sign In</h2>
        <p style={{ fontSize: 12, color: "#555", marginTop: -8 }}>{brand.motto}</p>
        {err && <p style={{ color: "#C40000", fontSize: 13 }}>{err}</p>}
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%", padding: 9, marginBottom: 10, boxSizing: "border-box" }} required />
        <input type="password" placeholder="Password" value={pass} onChange={(e) => setPass(e.target.value)} style={{ width: "100%", padding: 9, marginBottom: 14, boxSizing: "border-box" }} required />
        <button style={{ width: "100%", padding: 10, background: "#FFD814", border: "1px solid #FCD200", borderRadius: 8, fontWeight: "bold", cursor: "pointer" }}>Sign In</button>
      </form>
    </div>
  );

  const rep = students.find((s) => s.id === repId);
  if (rep) {
    const a = avg(rep.marks), vals = Object.values(rep.att || {});
    return (
      <div style={{ maxWidth: 500, margin: "20px auto", padding: 24, background: "#fff", border: "1px solid #DDD", borderTop: `5px solid ${brand.color}`, borderRadius: 8, fontFamily: "Arial, sans-serif" }}>
        <style>{`@media print { button { display: none; } }`}</style>
        <div style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #EEE", paddingBottom: 8, marginBottom: 10 }}>
          {brand.logo && <Image src={brand.logo} alt="Logo" width={42} height={42} unoptimized style={{ borderRadius: 4 }} />}
          <div><b>{brand.name}</b><div style={{ fontSize: 11, color: "#555" }}>{brand.motto} • {brand.address}</div></div>
        </div>
        <h3 style={{ marginTop: 0 }}>Report: {rep.name} ({rep.grade})</h3>
        <p style={{ fontSize: 13 }}>Present: <b>{vals.filter((v) => v === "Present").length}</b> | Absent: <b>{vals.filter((v) => v === "Absent").length}</b> | Rank: <b style={{ color: "#C7511F" }}>{getRank(rep)}</b></p>
        {SUBS.map((s) => <div key={s} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: "1px solid #EEE" }}><span>{s}</span><b>{rep.marks?.[s] ?? 0}%</b></div>)}
        <p><b>Average:</b> {a}% — <b style={{ color: a >= 50 ? "#067D62" : "#C40000" }}>{a >= 50 ? "PASSED" : "FAILED"}</b></p>
        <button onClick={() => window.print()} style={{ background: "#FFD814", border: "1px solid #FCD200", padding: "8px 16px", borderRadius: 8, marginRight: 8, fontWeight: "bold" }}>Print</button>
        <button onClick={() => setRepId(0)} style={{ background: "#F0F2F2", border: "1px solid #D5D9D9", padding: "8px 16px", borderRadius: 8 }}>Back</button>
      </div>
    );
  }

  const rcpt = students.find((s) => s.id === rcptId);
  if (rcpt) {
    const tot = rcpt.feeTotal || 0, paid = rcpt.feePaid || 0, bal = Math.max(0, tot - paid);
    return (
      <div style={{ maxWidth: 440, margin: "20px auto", padding: 24, background: "#fff", border: "1px solid #DDD", borderTop: `5px solid ${brand.color}`, borderRadius: 8, fontFamily: "Arial, sans-serif" }}>
        <style>{`@media print { button { display: none; } }`}</style>
        <div style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #EEE", paddingBottom: 8, marginBottom: 10 }}>
          {brand.logo && <Image src={brand.logo} alt="Logo" width={40} height={40} unoptimized style={{ borderRadius: 4 }} />}
          <div><b>{brand.name}</b><div style={{ fontSize: 11, color: "#555" }}>Official Fee Receipt • {date}</div></div>
        </div>
        <p><b>Student:</b> {rcpt.name} ({rcpt.grade})</p>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderTop: "1px solid #EEE" }}><span>Annual Fee:</span><b>{tot.toLocaleString()} ETB</b></div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderTop: "1px solid #EEE" }}><span>Amount Paid:</span><b style={{ color: "#067D62" }}>{paid.toLocaleString()} ETB</b></div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderTop: "1px solid #EEE", marginBottom: 14 }}><span>Remaining Balance:</span><b style={{ color: bal > 0 ? "#C40000" : "#067D62" }}>{bal.toLocaleString()} ETB</b></div>
        <button onClick={() => window.print()} style={{ background: "#FFD814", border: "1px solid #FCD200", padding: "8px 16px", borderRadius: 8, marginRight: 8, fontWeight: "bold" }}>Print Receipt</button>
        <button onClick={() => setRcptId(0)} style={{ background: "#F0F2F2", border: "1px solid #D5D9D9", padding: "8px 16px", borderRadius: 8 }}>Back</button>
      </div>
    );
  }
  const list = students.filter((s) => (s.name + s.grade).toLowerCase().includes(q.toLowerCase()));
  const totalCollected = students.reduce((a, s) => a + (s.feePaid || 0), 0);
  const card = { background: "#fff", padding: 14, borderRadius: 8, border: "1px solid #D5D9D9", marginBottom: 8 };
  const pill = (bg: string, bd: string) => ({ background: bg, border: `1px solid ${bd}`, padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: "bold" as const, cursor: "pointer" });
  const inp = { width: "100%", padding: 8, marginBottom: 10, boxSizing: "border-box" as const, border: "1px solid #888C8C", borderRadius: 4 };

  return (
    <div style={{ minHeight: "100vh", background: "#E3E6E6", fontFamily: "Arial, sans-serif" }}>
      <div style={{ background: "#131921", color: "#fff", padding: "10px 14px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {brand.logo && <Image src={brand.logo} alt="Logo" width={28} height={28} unoptimized style={{ borderRadius: 4 }} />}
          <b style={{ fontSize: 18 }}>{brand.name}<span style={{ color: brand.color }}>.portal</span></b>
          <span style={{ fontSize: 11, background: isTeacher ? "#007185" : "#C7511F", padding: "2px 6px", borderRadius: 4 }}>{isTeacher ? "Teacher" : "Admin"}</span>
          <span style={{ fontSize: 11, color: "#CCC" }}>({db})</span>
          <div style={{ flex: 1, display: "flex", minWidth: 180 }}>
            <input placeholder="Search students..." value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, padding: 8, border: "none", borderRadius: "4px 0 0 4px" }} />
            <span style={{ background: brand.color, color: "#111", padding: "7px 12px", borderRadius: "0 4px 4px 0", fontWeight: "bold" }}>🔍</span>
          </div>
          <button onClick={() => { setToken(""); localStorage.removeItem("sb_token"); }} style={{ background: "transparent", color: "#fff", border: "1px solid #848688", padding: "5px 10px", borderRadius: 4, fontSize: 12 }}>Sign Out</button>
        </div>
      </div>
      <div style={{ background: "#232F3E", color: "#fff", padding: "6px 14px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
          {TABS.map((m, i) => canSee(i) && <button key={m} onClick={() => { setTab(i); setEditId(0); }} style={{ padding: "5px 10px", border: tab === i ? "1px solid #fff" : "1px solid transparent", borderRadius: 3, color: "#fff", background: "transparent", cursor: "pointer", fontSize: 13 }}>{m}</button>)}
        </div>
      </div>
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: 14 }}>
        <h3 style={{ color: "#0F1111", marginTop: 4 }}>{TABS[tab]}</h3>
        {tab === 0 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
          <div style={card}><div style={{ fontSize: 12, color: "#565959" }}>Students</div><b style={{ fontSize: 24 }}>{students.length}</b></div>
          <div style={card}><div style={{ fontSize: 12, color: "#565959" }}>Teachers</div><b style={{ fontSize: 24 }}>{teachers.length}</b></div>
          <div style={card}><div style={{ fontSize: 12, color: "#565959" }}>Passed</div><b style={{ fontSize: 24, color: "#067D62" }}>{students.filter((s) => avg(s.marks) >= 50).length}</b></div>
          {!isTeacher && <div style={card}><div style={{ fontSize: 12, color: "#565959" }}>Fees Collected</div><b style={{ fontSize: 22, color: "#C7511F" }}>{totalCollected.toLocaleString()} ETB</b></div>}
        </div>}
        {!isTeacher && (tab === 1 || tab === 2 || tab === 3) && <form onSubmit={submit} style={card}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: tab === 1 ? 10 : 0 }}>
            <input placeholder="Name" value={t1} onChange={(e) => setT1(e.target.value)} style={{ padding: 8, flex: 1, minWidth: 150 }} />
            {tab === 1 && (classes.length > 0 ? <select value={t2 || classes[0]} onChange={(e) => setT2(e.target.value)} style={{ padding: 8 }}>{classes.map((c) => <option key={c} value={c}>{c}</option>)}</select> : <input placeholder="Grade" value={t2} onChange={(e) => setT2(e.target.value)} style={{ padding: 8, width: 100 }} />)}
            <button style={pill("#FFD814", "#FCD200")}>{editId ? "Update" : "Add"}</button>
          </div>
          {tab === 1 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 6 }}>
            {SUBS.map((s) => <label key={s} style={{ fontSize: 11 }}>{s}<input type="number" min={0} max={100} value={marks[s] ?? 0} onChange={(e) => setMarks({ ...marks, [s]: Math.min(100, Math.max(0, +e.target.value || 0)) })} style={{ width: "100%", padding: 4, boxSizing: "border-box" }} /></label>)}
          </div>}
        </form>}
        {!isTeacher && tab === 1 && list.map((s) => <div key={s.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          <div><b style={{ color: "#007185" }}>{s.name}</b> ({s.grade})</div>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => { setEditId(s.id); setT1(s.name); setT2(s.grade); setMarks(s.marks || initMarks()); }} style={pill("#F0F2F2", "#D5D9D9")}>Edit</button>
            <button onClick={() => { const n = students.filter((x) => x.id !== s.id); setStudents(n); save(n, teachers, classes); }} style={{ ...pill("#FFF4F4", "#C40000"), color: "#C40000" }}>Delete</button>
          </div>
        </div>)}
        {!isTeacher && (tab === 2 ? teachers : tab === 3 ? classes : []).map((item, i) => <div key={i} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b>{item}</b>
          <button onClick={() => {
            const n = tab === 2 ? teachers.filter((x) => x !== item) : classes.filter((x) => x !== item);
            if (tab === 2) { setTeachers(n); } else { setClasses(n); }
            save(students, tab === 2 ? n : teachers, tab === 3 ? n : classes);
          }} style={{ ...pill("#FFF4F4", "#C40000"), color: "#C40000" }}>Delete</button>
        </div>)}
        {tab === 4 && <div>
          <div style={{ marginBottom: 10 }}><input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: 7 }} /></div>
          {list.map((s) => {
            const st = s.att?.[date];
            const markAtt = (val: string) => { const n = students.map((x) => (x.id === s.id ? { ...x, att: { ...(x.att || {}), [date]: val } } : x)); setStudents(n); save(n, teachers, classes); };
            return <div key={s.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
              <div><b>{s.name}</b> ({s.grade}) — <span style={{ color: st === "Present" ? "#067D62" : st === "Absent" ? "#C40000" : "#555", fontWeight: "bold" }}>{st || "Unmarked"}</span></div>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => markAtt("Present")} style={pill(st === "Present" ? "#067D62" : "#F0F2F2", "#067D62")}>Present</button>
                <button onClick={() => markAtt("Absent")} style={pill(st === "Absent" ? "#C40000" : "#FFF4F4", "#C40000")}>Absent</button>
              </div>
            </div>;
          })}
        </div>}
        {tab === 5 && list.map((s) => {
          const a = avg(s.marks);
          return <div key={s.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
            <div><b>{s.name}</b> ({s.grade}) • Avg: <b>{a}%</b> • Rank: <b style={{ color: "#C7511F" }}>{getRank(s)}</b> • <b style={{ color: a >= 50 ? "#067D62" : "#C40000" }}>{a >= 50 ? "PASSED" : "FAILED"}</b></div>
            <button onClick={() => setRepId(s.id)} style={pill("#FFD814", "#FCD200")}>Report Card</button>
          </div>;
        })}
        {!isTeacher && tab === 6 && list.map((s) => {
          const tot = s.feeTotal || 0, paid = s.feePaid || 0, bal = Math.max(0, tot - paid);
          const upFee = (field: "feeTotal" | "feePaid", v: number) => { const n = students.map((x) => (x.id === s.id ? { ...x, [field]: Math.max(0, v) } : x)); setStudents(n); save(n, teachers, classes); };
          return <div key={s.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div><b>{s.name}</b> ({s.grade})<div style={{ fontSize: 12, color: bal > 0 ? "#C40000" : "#067D62" }}>Balance: <b>{bal.toLocaleString()} ETB</b></div></div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              <label style={{ fontSize: 11 }}>Total: <input type="number" value={tot} onChange={(e) => upFee("feeTotal", +e.target.value || 0)} style={{ width: 80, padding: 4 }} /></label>
              <label style={{ fontSize: 11 }}>Paid: <input type="number" value={paid} onChange={(e) => upFee("feePaid", +e.target.value || 0)} style={{ width: 80, padding: 4 }} /></label>
              <button onClick={() => setRcptId(s.id)} style={pill("#FFD814", "#FCD200")}>Receipt</button>
            </div>
          </div>;
        })}
        {!isTeacher && tab === 7 && <form onSubmit={(e) => { e.preventDefault(); save(students, teachers, classes, brand, staff); }} style={card}>
          <h4 style={{ marginTop: 0 }}>School Branding</h4>
          <input placeholder="School Name" value={brand.name} onChange={(e) => setBrand({ ...brand, name: e.target.value })} style={inp} />
          <input placeholder="Motto" value={brand.motto} onChange={(e) => setBrand({ ...brand, motto: e.target.value })} style={inp} />
          <input placeholder="Address" value={brand.address} onChange={(e) => setBrand({ ...brand, address: e.target.value })} style={inp} />
          <input type="color" value={brand.color} onChange={(e) => setBrand({ ...brand, color: e.target.value })} style={{ width: 60, height: 30, padding: 0, border: "none", marginBottom: 10 }} />
          <div style={{ marginBottom: 10 }}>
            <label style={{ fontSize: 12 }}>Logo (PNG/JPG)</label><br />
            <input type="file" accept="image/*" onChange={onLogo} />
          </div>
          <button style={{ ...pill("#FFD814", "#FCD200"), width: "100%" }}>Save Branding</button>
        </form>}
        {!isTeacher && tab === 7 && <form onSubmit={(e) => { e.preventDefault(); if (newStaff) { const n = [...staff, newStaff.toLowerCase()]; setStaff(n); save(students, teachers, classes, brand, n); setNewStaff(""); } }} style={card}>
          <h4 style={{ marginTop: 0 }}>Staff Management</h4>
          <input placeholder="Staff Email" value={newStaff} onChange={(e) => setNewStaff(e.target.value)} style={inp} />
          <button style={{ ...pill("#FFD814", "#FCD200"), width: "100%" }}>Add Staff</button>
        </form>}
        {!isTeacher && tab === 7 && staff.map((s) => <div key={s} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b>{s}</b>
          <button onClick={() => { const n = staff.filter((x) => x !== s); setStaff(n); save(students, teachers, classes, brand, n); }} style={{ ...pill("#FFF4F4", "#C40000"), color: "#C40000" }}>Remove</button>
        </div>)}
      </div>
    </div>
  );
}
