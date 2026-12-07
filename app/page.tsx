 "use client";

import { useState, useEffect } from "react";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export default function Home() {
  const [tab, setTab] = useState("Dashboard");
  const [students, setStudents] = useState([
    { id: 1, name: "Abebe Kebede", grade: "Grade 10", status: "Present", score: 85 },
    { id: 2, name: "Chaltu Tadesse", grade: "Grade 11", status: "Absent", score: 42 },
  ]);
  const [teachers, setTeachers] = useState(["Tadesse Alemu (Math)", "Meron Bekele (English)"]);
  const [classes, setClasses] = useState(["Grade 10 - A", "Grade 11 - B"]);
  const [text1, setText1] = useState("");
  const [text2, setText2] = useState("");
  const [score, setScore] = useState("80");
  const [reportId, setReportId] = useState(0);
  const [dbStatus, setDbStatus] = useState("Ready");

  useEffect(() => {
    if (!URL || !KEY) return;
    fetch(URL + "/rest/v1/school_records?id=eq.1&select=data", {
      headers: { apikey: KEY, Authorization: "Bearer " + KEY },
    })
      .then((res) => res.json())
      .then((rows) => {
        if (Array.isArray(rows) && rows[0] && rows[0].data) {
          const d = rows[0].data;
          if (d.students) setStudents(d.students);
          if (d.teachers) setTeachers(d.teachers);
          if (d.classes) setClasses(d.classes);
        }
        setDbStatus("Cloud DB Connected");
      })
      .catch(() => setDbStatus("Offline"));
  }, []);

  function saveAll(s: typeof students, t: string[], c: string[]) {
    if (!URL || !KEY) return;
    setDbStatus("Saving...");
    fetch(URL + "/rest/v1/school_records", {
      method: "POST",
      headers: {
        apikey: KEY,
        Authorization: "Bearer " + KEY,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify({ id: 1, data: { students: s, teachers: t, classes: c } }),
    })
      .then((res) => setDbStatus(res.ok ? "Saved to Cloud" : "Save Error"))
      .catch(() => setDbStatus("Save Error"));
  }

  function handleAdd(e: { preventDefault: () => void }) {
    e.preventDefault();
    if (!text1) return;
    if (tab === "Students") {
      const next = [...students, { id: Date.now(), name: text1, grade: text2 || "Grade 10", status: "Present", score: parseInt(score, 10) || 0 }];
      setStudents(next);
      saveAll(next, teachers, classes);
    } else if (tab === "Teachers") {
      const next = [...teachers, text1];
      setTeachers(next);
      saveAll(students, next, classes);
    } else if (tab === "Classes") {
      const next = [...classes, text1];
      setClasses(next);
      saveAll(students, teachers, next);
    }
    setText1("");
    setText2("");
  }

  const report = students.find((s) => s.id === reportId);

  if (report) {
    return (
      <div style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 550, margin: "20px auto", background: "white", border: "2px solid #14532D", borderRadius: 12 }}>
        <h2 style={{ color: "#14532D", textAlign: "center" }}>School Report Card</h2>
        <p><b>Name:</b> {report.name}</p>
        <p><b>Grade:</b> {report.grade}</p>
        <p><b>Attendance:</b> {report.status}</p>
        <p><b>Score:</b> {report.score}%</p>
        <p><b>Result:</b> <b style={{ color: report.score >= 50 ? "#16A34A" : "#DC2626" }}>{report.score >= 50 ? "PASS" : "FAIL"}</b></p>
        <div style={{ marginTop: 24, display: "flex", gap: 10 }}>
          <button onClick={() => window.print()} style={{ background: "#14532D", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer" }}>Print</button>
          <button onClick={() => setReportId(0)} style={{ background: "#64748B", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer" }}>Back</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F1F5F9", fontFamily: "sans-serif", color: "#1E293B" }}>
      <div style={{ width: 210, background: "#14532D", color: "white", padding: 20 }}>
        <h3 style={{ margin: "0 0 6px" }}>School Admin</h3>
        <div style={{ fontSize: 12, marginBottom: 20, opacity: 0.8 }}>{dbStatus}</div>
        {["Dashboard", "Students", "Teachers", "Classes", "Attendance", "Results"].map((m) => (
          <div key={m} onClick={() => setTab(m)} style={{ padding: 10, cursor: "pointer", borderRadius: 8, marginBottom: 4, background: tab === m ? "rgba(255,255,255,0.2)" : "transparent" }}>{m}</div>
        ))}
      </div>

      <div style={{ flex: 1, padding: 28 }}>
        <h2 style={{ color: "#14532D", margin: "0 0 20px" }}>{tab}</h2>

        {tab === "Dashboard" && (
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <div style={{ background: "white", padding: 20, borderRadius: 10, flex: 1 }}>Students: <b>{students.length}</b></div>
            <div style={{ background: "white", padding: 20, borderRadius: 10, flex: 1 }}>Teachers: <b>{teachers.length}</b></div>
            <div style={{ background: "white", padding: 20, borderRadius: 10, flex: 1 }}>Classes: <b>{classes.length}</b></div>
            <div style={{ background: "white", padding: 20, borderRadius: 10, flex: 1 }}>Passed: <b>{students.filter((s) => s.score >= 50).length}</b></div>
          </div>
        )}

        {(tab === "Students" || tab === "Teachers" || tab === "Classes") && (
          <form onSubmit={handleAdd} style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
            <input placeholder={tab === "Students" ? "Student Name" : tab === "Teachers" ? "Teacher Name" : "Class Name"} value={text1} onChange={(e) => setText1(e.target.value)} style={{ padding: 10, borderRadius: 6, border: "1px solid #CBD5E1" }} />
            {tab === "Students" && <input placeholder="Grade" value={text2} onChange={(e) => setText2(e.target.value)} style={{ padding: 10, borderRadius: 6, border: "1px solid #CBD5E1" }} />}
            {tab === "Students" && <input type="number" placeholder="Score" value={score} onChange={(e) => setScore(e.target.value)} style={{ padding: 10, borderRadius: 6, border: "1px solid #CBD5E1", width: 90 }} />}
            <button type="submit" style={{ background: "#14532D", color: "white", border: "none", padding: "10px 18px", borderRadius: 6, cursor: "pointer" }}>Add</button>
          </form>
        )}

        {tab === "Students" && students.map((s) => (
          <div key={s.id} style={{ background: "white", padding: 14, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
            <span><b>{s.name}</b> ({s.grade})</span>
            <button onClick={() => { const next = students.filter((x) => x.id !== s.id); setStudents(next); saveAll(next, teachers, classes); }} style={{ background: "#DC2626", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>Delete</button>
          </div>
        ))}

        {tab === "Teachers" && teachers.map((t, i) => (
          <div key={i} style={{ background: "white", padding: 14, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
            <b>{t}</b>
            <button onClick={() => { const next = teachers.filter((_, idx) => idx !== i); setTeachers(next); saveAll(students, next, classes); }} style={{ background: "#DC2626", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>Delete</button>
          </div>
        ))}

        {tab === "Classes" && classes.map((c, i) => (
          <div key={i} style={{ background: "white", padding: 14, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
            <b>{c}</b>
            <button onClick={() => { const next = classes.filter((_, idx) => idx !== i); setClasses(next); saveAll(students, teachers, next); }} style={{ background: "#DC2626", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>Delete</button>
          </div>
        ))}

        {tab === "Attendance" && students.map((s) => (
          <div key={s.id} style={{ background: "white", padding: 14, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
            <span><b>{s.name}</b> — {s.status}</span>
            <div>
              <button onClick={() => { const next = students.map((x) => (x.id === s.id ? { ...x, status: "Present" } : x)); setStudents(next); saveAll(next, teachers, classes); }} style={{ background: "#16A34A", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>Present</button>{" "}
              <button onClick={() => { const next = students.map((x) => (x.id === s.id ? { ...x, status: "Absent" } : x)); setStudents(next); saveAll(next, teachers, classes); }} style={{ background: "#DC2626", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>Absent</button>
            </div>
          </div>
        ))}

        {tab === "Results" && students.map((s) => (
          <div key={s.id} style={{ background: "white", padding: 14, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span><b>{s.name}</b> — {s.score}% (<b style={{ color: s.score >= 50 ? "#16A34A" : "#DC2626" }}>{s.score >= 50 ? "PASS" : "FAIL"}</b>)</span>
            <button onClick={() => setReportId(s.id)} style={{ background: "#0369A1", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>Print Report</button>
          </div>
        ))}
      </div>
    </div>
  );
}
