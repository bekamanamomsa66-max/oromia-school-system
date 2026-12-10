"use client";

import { useState, type FormEvent, type CSSProperties } from "react";
import Image from "next/image";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const DEFAULT_SUBJECTS = [
  "Afaan Oromo", "Mathematics", "English", "Biology",
  "Physics", "Chemistry", "History", "Geography",
];

type Language = "om" | "en";

interface Student {
  id: number;
  name: string;
  grade: string;
  marks: Record<string, number>;
  att: Record<string, string>;
  feeTotal: number;
  feePaid: number;
}

interface Brand {
  name: string;
  motto: string;
  address: string;
  logo: string;
  color: string;
}

const DEFAULT_BRAND: Brand = {
  name: "Oromia School",
  motto: "Excellence in Education",
  address: "Dembi Dolo, Oromia",
  logo: "",
  color: "#0F766E",
};

const TEXT = {
  en: {
    title: "Parent Portal",
    subtitle: "Enter your child's Student ID to view grades, attendance, and fees.",
    idPlaceholder: "Enter Student ID (e.g. 1733849201)",
    search: "Check Result",
    searching: "Searching...",
    notFound: "No student found with that ID. Please check and try again.",
    connError: "Could not connect to the school database.",
    grade: "Grade",
    average: "Average",
    passed: "PASSED",
    failed: "FAILED",
    attendance: "Attendance Summary",
    present: "Present Days",
    absent: "Absent Days",
    grades: "Subject Marks",
    fees: "School Fee Status",
    totalFee: "Total Fee",
    paid: "Paid",
    balance: "Remaining Balance",
    clear: "Check Another Student",
  },
  om: {
    title: "Fuula Maatii (Parent Portal)",
    subtitle: "Qabxii, hordoffii fi kaffaltii mucaa keessanii ilaaluuf Lakkoofsa Eenyummaa (ID) barataa galchaa.",
    idPlaceholder: "ID Barataa galchaa (fkn. 1733849201)",
    search: "Bu'aa Ilaali",
    searching: "Barbaadaa jira...",
    notFound: "Barataan ID kanaan galmaa'e hin argamne. Irra deebi'aa mirkaneessaa.",
    connError: "Kuusdeetaa mana barumsaa waliin walqunnamuun hin danda'amne.",
    grade: "Kutaa",
    average: "Giddugaleessa",
    passed: "DARBEERA",
    failed: "KUFEERA",
    attendance: "Cuunfaa Hordoffii (Attendance)",
    present: "Guyyaa Argame",
    absent: "Guyyaa Hafe",
    grades: "Qabxii Gosa Barnootaa",
    fees: "Haala Kaffaltii",
    totalFee: "Waliigala Kaffaltii",
    paid: "Kan Kaffalame",
    balance: "Haftee Kaffaltii",
    clear: "Barataa Biraa Ilaali",
  },
};

 const inputStyle: CSSProperties = {
  width: "100%", boxSizing: "border-box", padding: "10px 12px",
  border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 14,
  background: "#fff", color: "#0F172A", marginBottom: 10,
};


const panel: CSSProperties = {
  background: "#fff",
  padding: 18,
  borderRadius: 14,
  border: "1px solid #E2E8F0",
  marginBottom: 14,
};
export default function ParentPortal() {
  const [lang, setLang] = useState<Language>("om");
  const t = TEXT[lang];

  const [studentIdInput, setStudentIdInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [student, setStudent] = useState<Student | null>(null);
  const [brand, setBrand] = useState<Brand>(DEFAULT_BRAND);
  const [subjects, setSubjects] = useState<string[]>(DEFAULT_SUBJECTS);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanId = studentIdInput.trim();
    if (!cleanId) return;

    setLoading(true);
    setError("");
    setStudent(null);

    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/school_records?id=eq.1&select=data`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
        }
      );

      if (!response.ok) throw new Error("Failed");
      const rows = await response.json();
      const data = rows?.[0]?.data;

      if (data?.brand) setBrand({ ...DEFAULT_BRAND, ...data.brand });
      if (data?.subs?.length) setSubjects(data.subs);

      const list: Student[] = data?.students || [];
      const found = list.find((item) => String(item.id) === cleanId);

      if (!found) {
        setError(t.notFound);
      } else {
        setStudent(found);
      }
    } catch {
      setError(t.connError);
    } finally {
      setLoading(false);
    }
  }

  const font = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  const avg = student && subjects.length
    ? Math.round(subjects.reduce((sum, sub) => sum + (Number(student.marks?.[sub]) || 0), 0) / subjects.length)
    : 0;
  const attValues = student ? Object.values(student.att || {}) : [];
  const balance = student ? Math.max(0, (student.feeTotal || 0) - (student.feePaid || 0)) : 0;

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: font, color: "#0F172A" }}>
      <header style={{ background: "#0F172A", color: "#fff", padding: "16px 18px" }}>
        <div style={{ maxWidth: 640, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {brand.logo && (
              <Image src={brand.logo} alt="School logo" width={38} height={38} unoptimized style={{ borderRadius: 8, objectFit: "contain" }} />
            )}
            <div>
              <div style={{ fontWeight: 800, fontSize: 17 }}>{brand.name}</div>
              <div style={{ color: "#CBD5E1", fontSize: 11 }}>{brand.motto}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLang(lang === "om" ? "en" : "om")}
            style={{ background: "#1E293B", color: "#fff", border: "1px solid #475569", padding: "7px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
          >
            {lang === "om" ? "EN" : "OM"}
          </button>
        </div>
      </header>
      <main style={{ maxWidth: 640, margin: "0 auto", padding: 18 }}>
        {!student ? (
          <form onSubmit={handleSearch} style={{ ...panel, marginTop: 24 }}>
            <h2 style={{ marginTop: 0, color: brand.color }}>{t.title}</h2>
            <p style={{ color: "#475569", fontSize: 14, lineHeight: 1.5 }}>{t.subtitle}</p>
            {error && (
              <div style={{ background: "#FEF2F2", color: "#B91C1C", padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 13 }}>
                {error}
              </div>
            )}
            <input
              type="text"
              inputMode="numeric"
              required
              placeholder={t.idPlaceholder}
              value={studentIdInput}
              onChange={(e) => setStudentIdInput(e.target.value)}
              style={inputStyle}
            />
            <button
              type="submit"
              disabled={loading}
              style={{ width: "100%", background: brand.color, color: "#fff", border: 0, padding: 13, borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer" }}
            >
              {loading ? t.searching : t.search}
            </button>
          </form>
        ) : (
          <div>
            <div style={{ ...panel, borderTop: `5px solid ${brand.color}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <h2 style={{ margin: 0 }}>{student.name}</h2>
                  <div style={{ color: "#64748B", fontSize: 13, marginTop: 4 }}>
                    {t.grade}: <strong>{student.grade}</strong> · ID: {student.id}
                  </div>
                </div>
                <span style={{
                  background: avg >= 50 ? "#ECFDF5" : "#FEF2F2",
                  color: avg >= 50 ? "#059669" : "#DC2626",
                  padding: "6px 12px",
                  borderRadius: 8,
                  fontWeight: 800,
                  fontSize: 13,
                }}>
                  {avg >= 50 ? t.passed : t.failed} ({avg}%)
                </span>
              </div>
            </div>

            <div style={panel}>
              <h3 style={{ marginTop: 0, fontSize: 16 }}>{t.grades}</h3>
              {subjects.map((sub) => (
                <div key={sub} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #F1F5F9", fontSize: 14 }}>
                  <span>{sub}</span>
                  <strong>{student.marks?.[sub] ?? 0}%</strong>
                </div>
              ))}
            </div>

            <div style={panel}>
              <h3 style={{ marginTop: 0, fontSize: 16 }}>{t.attendance}</h3>
              <div style={{ display: "flex", gap: 16, fontSize: 14 }}>
                <div style={{ flex: 1, background: "#ECFDF5", padding: 12, borderRadius: 8, color: "#059669" }}>
                  {t.present}: <strong>{attValues.filter((v) => v === "Present").length}</strong>
                </div>
                <div style={{ flex: 1, background: "#FEF2F2", padding: 12, borderRadius: 8, color: "#DC2626" }}>
                  {t.absent}: <strong>{attValues.filter((v) => v === "Absent").length}</strong>
                </div>
              </div>
            </div>

            <div style={panel}>
              <h3 style={{ marginTop: 0, fontSize: 16 }}>{t.fees}</h3>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 14 }}>
                <span>{t.totalFee}:</span>
                <strong>{(student.feeTotal || 0).toLocaleString()} ETB</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 14 }}>
                <span>{t.paid}:</span>
                <strong>{(student.feePaid || 0).toLocaleString()} ETB</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderTop: "1px solid #E2E8F0", fontSize: 14, color: balance > 0 ? "#DC2626" : "#059669" }}>
                <span>{t.balance}:</span>
                <strong>{balance.toLocaleString()} ETB</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={() => { setStudent(null); setStudentIdInput(""); }}
              style={{ width: "100%", background: "#E2E8F0", color: "#0F172A", border: 0, padding: 12, borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer" }}
            >
              {t.clear}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
