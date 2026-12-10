 "use client";
import { useState, useEffect, FormEvent } from "react";
import Image from "next/image";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const DEF_SUBS = ["Afaan Oromo", "Mathematics", "English", "Biology", "Physics", "Chemistry", "History", "Geography"];

interface Student { id: number; name: string; grade: string; marks: Record<string, number>; att?: Record<string, string>; feeTotal?: number; feePaid?: number; }
interface Brand { name: string; motto: string; address: string; logo: string; color: string; }

export default function ParentPortal() {
  const [lang, setLang] = useState<"en" | "om">("om");
  const [students, setStudents] = useState<Student[]>([]);
  const [subs, setSubs] = useState<string[]>([...DEF_SUBS]);
  const [brand, setBrand] = useState<Brand>({ name: "Oromia School", motto: "Excellence in Education", address: "Dembi Dolo, Oromia", logo: "", color: "#0F766E" });
  const [sid, setSid] = useState("");
  const [sname, setSname] = useState("");
  const [found, setFound] = useState<Student | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!URL || !KEY) return;
    fetch(`${URL}/rest/v1/school_records?id=eq.1&select=data`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } })
      .then((r) => r.json())
      .then((rows) => {
        if (rows?.[0]?.data) {
          setStudents(rows[0].data.students || []);
          if (rows[0].data.subs?.length) setSubs(rows[0].data.subs);
          if (rows[0].data.brand) setBrand((b) => ({ ...b, ...rows[0].data.brand }));
        }
      });
  }, []);

  const avg = (m?: Record<string, number>) => (m && subs.length ? Math.round(subs.reduce((a, s) => a + (+m[s] || 0), 0) / subs.length) : 0);
  const getRank = (st: Student) => {
    const m = students.filter((x) => x.grade === st.grade).sort((a, b) => avg(b.marks) - avg(a.marks));
    return `${m.findIndex((x) => x.id === st.id) + 1} / ${m.length}`;
  };

  function search(e: FormEvent) {
    e.preventDefault();
    const st = students.find((x) => String(x.id) === sid.trim() && x.name.toLowerCase().includes(sname.trim().toLowerCase()));
    if (st) { setFound(st); setErr(""); }
    else setErr(lang === "om" ? "Lakk. Eenyummaa ykn Maqaan hin argamne!" : "Student ID or Name not found!");
  }

  const font = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  const inp = { width: "100%", padding: "10px 12px", marginBottom: 12, boxSizing: "border-box" as const, border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 14 };

  if (found) {
    const a = avg(found.marks), vals = Object.values(found.att || {}), tot = found.feeTotal || 0, paid = found.feePaid || 0, bal = Math.max(0, tot - paid);
    return (
      <div style={{ minHeight: "100vh", background: "#F8FAFC", padding: 16, fontFamily: font }}>
        <style>{`@media print { button { display: none; } }`}</style>
        <div style={{ maxWidth: 520, margin: "10px auto", padding: 28, background: "#fff", border: "1px solid #E2E8F0", borderTop: `6px solid ${brand.color}`, borderRadius: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #F1F5F9", paddingBottom: 14, marginBottom: 16 }}>
            {brand.logo && <Image src={brand.logo} alt="Logo" width={46} height={46} unoptimized style={{ borderRadius: 8 }} />}
            <div><b style={{ fontSize: 18 }}>{brand.name}</b><div style={{ fontSize: 12, color: "#64748B" }}>{brand.motto} • {brand.address}</div></div>
          </div>

          <h3 style={{ margin: "0 0 12px" }}>{found.name} <span style={{ color: "#64748B", fontWeight: 500 }}>({found.grade})</span></h3>

          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", background: "#F8FAFC", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 14 }}>
            <span>{lang === "om" ? "Argamera" : "Present"}: <b style={{ color: "#059669" }}>{vals.filter((v) => v === "Present").length}</b></span>
            <span>{lang === "om" ? "Hafeera" : "Absent"}: <b style={{ color: "#DC2626" }}>{vals.filter((v) => v === "Absent").length}</b></span>
            <span>{lang === "om" ? "Sadarkaa" : "Rank"}: <b style={{ color: brand.color }}>{getRank(found)}</b></span>
          </div>

          {subs.map((s) => (
            <div key={s} style={{ display: "flex", justifyContent: "space-between", padding: "8px 4px", borderBottom: "1px solid #F1F5F9", fontSize: 14 }}>
              <span style={{ color: "#334155" }}>{s}</span><b>{found.marks?.[s] ?? 0}%</b>
            </div>
          ))}

          <div style={{ margin: "16px 0", padding: 12, borderRadius: 10, background: a >= 50 ? "#ECFDF5" : "#FEF2F2", display: "flex", justifyContent: "space-between" }}>
            <b>{lang === "om" ? "Giddugaleessa" : "Average"}: {a}%</b>
            <b style={{ color: a >= 50 ? "#059669" : "#DC2626" }}>{a >= 50 ? (lang === "om" ? "DARBEERA" : "PASSED") : (lang === "om" ? "KUFEERA" : "FAILED")}</b>
          </div>

          <div style={{ background: "#F8FAFC", padding: 12, borderRadius: 10, fontSize: 13, marginBottom: 16, display: "flex", justifyContent: "space-between" }}>
            <span>{lang === "om" ? "Kaffaltii Kaffalame" : "Fee Paid"}: <b style={{ color: "#059669" }}>{paid.toLocaleString()} ETB</b></span>
            <span>{lang === "om" ? "Haftee" : "Balance"}: <b style={{ color: bal > 0 ? "#DC2626" : "#059669" }}>{bal.toLocaleString()} ETB</b></span>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => window.print()} style={{ background: brand.color, color: "#fff", border: "none", padding: "9px 16px", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>{lang === "om" ? "Maxxansi" : "Print"}</button>
            <button onClick={() => setFound(null)} style={{ background: "#F1F5F9", border: "1px solid #E2E8F0", padding: "9px 16px", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>{lang === "om" ? "Deebi'i" : "Back"}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)", fontFamily: font, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ width: "100%", maxWidth: 380, background: "#fff", borderRadius: 16, boxShadow: "0 10px 25px rgba(15,23,42,0.08)", overflow: "hidden", border: "1px solid #E2E8F0" }}>
        <div style={{ background: "#0F172A", color: "#fff", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 17 }}>{brand.name}</div>
            <div style={{ fontSize: 11, color: "#94A3B8" }}>{lang === "om" ? "Poortaalii Barattootaa fi Maatii" : "Student & Parent Portal"}</div>
          </div>
          <button type="button" onClick={() => setLang(lang === "om" ? "en" : "om")} style={{ background: "#1E293B", color: "#fff", border: "1px solid #334155", padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>{lang === "om" ? "EN" : "OM"}</button>
        </div>
        <form onSubmit={search} style={{ padding: 24 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18 }}>{lang === "om" ? "Bu'aa Barataa Ilaali" : "Check Student Result"}</h2>
          {err && <div style={{ background: "#FEF2F2", color: "#DC2626", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 12 }}>{err}</div>}
          <input placeholder={lang === "om" ? "Lakk. Eenyummaa Barataa (ID)" : "Student ID"} value={sid} onChange={(e) => setSid(e.target.value)} style={inp} required />
          <input placeholder={lang === "om" ? "Maqaa Barataa" : "Student Name"} value={sname} onChange={(e) => setSname(e.target.value)} style={inp} required />
          <button style={{ width: "100%", padding: 11, background: brand.color, color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>{lang === "om" ? "Bu'aa Agarsiisi" : "View Result"}</button>
        </form>
      </div>
    </div>
  );
}
