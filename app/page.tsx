  "use client";
 
 import {
   useEffect,
   useMemo,
   useState,
   useSyncExternalStore,
   type ChangeEvent,
   type FormEvent,
   type CSSProperties,
 } from "react";
 import Image from "next/image";
 
 const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
 const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
 const DEFAULT_SUBJECTS = [
   "Oromo Language", "Mathematics", "English", "Biology",
   "Physics", "Chemistry", "History", "Geography",
 ];
 
 type Language = "om" | "en";
 type Marks = Record<string, number>;
 type Attendance = Record<string, string>;
 
 interface Student {
   id: number;
   name: string;
   grade: string;
   marks: Marks;
   att: Attendance;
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
     tabs: ["Dashboard", "Students", "Teachers", "Classes", "Attendance", "Grades", "Fees", "Settings"],
     signIn: "Sign In", signOut: "Sign Out", search: "Search students...",
     students: "Total Students", teachers: "Total Teachers", passed: "Passed Students",
     fees: "Fees Collected", name: "Full Name", grade: "Grade", add: "Add New",
     update: "Update", edit: "Edit", delete: "Delete", present: "Present",
     absent: "Absent", unmarked: "Unmarked", report: "Report Card",
     editMarks: "Edit Marks", saveMarks: "Save Marks", cancel: "Cancel",
     balance: "Balance", totalFee: "Total Fee", paid: "Paid", receipt: "Receipt",
     print: "Print", back: "Back", branding: "School Branding",
     saveBranding: "Save Branding", staff: "Staff Access", addStaff: "Add Staff",
     remove: "Remove", average: "Average", rank: "Rank", allClasses: "All Classes",
     export: "Export CSV", subjects: "Manage Subjects", subjectName: "Subject name",
     idCard: "Student ID Card", passedLabel: "PASSED", failedLabel: "FAILED",
     noStudents: "No students found.", database: "Database",
   },
   om: {
     tabs: ["Daashboordii", "Barattoota", "Barsiisota", "Kutaalee", "Hordoffii", "Qabxii", "Kaffaltii", "Qindaa'ina"],
     signIn: "Seeni", signOut: "Ba'i", search: "Barataa barbaadi...",
     students: "Baay'ina Barattootaa", teachers: "Baay'ina Barsiisotaa", passed: "Kan Darban",
     fees: "Kaffaltii Walitti Qabame", name: "Maqaa Guutuu", grade: "Kutaa", add: "Dabali",
     update: "Haaromsuu", edit: "Gulaali", delete: "Haqi", present: "Argameera",
     absent: "Hafeera", unmarked: "Hin Guutamne", report: "Kaardii Qabxii",
     editMarks: "Qabxii Gulaali", saveMarks: "Ol-kaa'i", cancel: "Dhiisi",
     balance: "Haftee", totalFee: "Waliigala", paid: "Kan Kaffalame", receipt: "Nagahee",
     print: "Maxxansi", back: "Deebi'i", branding: "Eenyummaa Mana Barumsaa",
     saveBranding: "Ol-kaa'i", staff: "Hojjettoota", addStaff: "Hojjetaa Dabali",
     remove: "Haqi", average: "Giddugaleessa", rank: "Sadarkaa", allClasses: "Kutaalee Hunda",
     export: "CSV Buusi", subjects: "Gosa Barnootaa", subjectName: "Maqaa gosa barnootaa",
     idCard: "Kaardii Barataa", passedLabel: "DARBEERA", failedLabel: "KUFEERA",
     noStudents: "Barataan hin argamne.", database: "Kuusdeetaa",
   },
 };
 
 const buttonPrimary = (color: string): CSSProperties => ({
   background: color, color: "#fff", border: 0, padding: "9px 14px",
   borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer",
 });
 const buttonSoft: CSSProperties = {
   background: "#F1F5F9", color: "#0F172A", border: "1px solid #E2E8F0",
   padding: "8px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
 };
 const buttonDanger: CSSProperties = {
   background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA",
   padding: "8px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
 };
 const inputStyle: CSSProperties = {
   width: "100%", boxSizing: "border-box", padding: "10px 12px",
   border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 14,
   background: "#fff", marginBottom: 10,
 };
 const panel: CSSProperties = {
   background: "#fff", padding: 16, borderRadius: 12,
   border: "1px solid #E2E8F0", marginBottom: 12,
 };
 export default function Home() {
   const mounted = useSyncExternalStore(
     () => () => {},
     () => true,
     () => false
   );
 
   const [lang] = useState<Language>("en");
   const t = TEXT[lang];
 
   const [token, setToken] = useState(() =>
     typeof window !== "undefined" ? localStorage.getItem("sb_token") || "" : ""
   );
   const [userEmail, setUserEmail] = useState(() =>
     typeof window !== "undefined" ? localStorage.getItem("sb_email") || "" : ""
   );
   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [confirmPassword, setConfirmPassword] = useState("");
   const [showPassword, setShowPassword] = useState(false);
   const [fullName, setFullName] = useState("");
   const [authMode, setAuthMode] = useState<"register" | "login" | "forgot" | "reset">("register");
   const [recoveryToken, setRecoveryToken] = useState("");
   const [error, setError] = useState("");
   const [successMessage, setSuccessMessage] = useState("");
   const [authLoading, setAuthLoading] = useState(false);
   const [dbStatus, setDbStatus] = useState("Ready");
 
   const [brand, setBrand] = useState<Brand>(() => {
     if (typeof window === "undefined") return DEFAULT_BRAND;
     try {
       const savedBrand = localStorage.getItem("school_brand");
       return savedBrand ? { ...DEFAULT_BRAND, ...JSON.parse(savedBrand) } : DEFAULT_BRAND;
     } catch {
       return DEFAULT_BRAND;
     }
   });
 
   const [students, setStudents] = useState<Student[]>([]);
   const [teachers, setTeachers] = useState<string[]>([]);
   const [classes, setClasses] = useState<string[]>([]);
   const [subjects, setSubjects] = useState<string[]>(DEFAULT_SUBJECTS);
   const [staff, setStaff] = useState<string[]>([]);
 
   const [tab, setTab] = useState(0);
   const [search, setSearch] = useState("");
   const [gradeFilter, setGradeFilter] = useState("");
   const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
 
   const [nameInput, setNameInput] = useState("");
   const [gradeInput, setGradeInput] = useState("");
   const [marksInput, setMarksInput] = useState<Marks>(
     Object.fromEntries(DEFAULT_SUBJECTS.map((subject) => [subject, 80]))
   );
   const [editingStudentId, setEditingStudentId] = useState<number | null>(null);
   const [editingMarksId, setEditingMarksId] = useState<number | null>(null);
   const [editingMarks, setEditingMarks] = useState<Marks>({});
 
   const [newSubject, setNewSubject] = useState("");
   const [newStaff, setNewStaff] = useState("");
   const [reportId, setReportId] = useState<number | null>(null);
   const [receiptId, setReceiptId] = useState<number | null>(null);
   const [idCardId, setIdCardId] = useState<number | null>(null);
 
   useEffect(() => {
     const hash = window.location.hash;
     if (hash.includes("type=recovery")) {
       const params = new URLSearchParams(hash.replace(/^#/, ""));
       const accessToken = params.get("access_token");
       if (accessToken) {
         setRecoveryToken(accessToken);
         setAuthMode("reset");
         setError("");
         setSuccessMessage("");
         window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
       }
     }
   }, []);
 
   useEffect(() => {
     if (!token || !SUPABASE_URL || !SUPABASE_KEY) return;
     let active = true;
     async function loadData() {
       try {
         const response = await fetch(
           `${SUPABASE_URL}/rest/v1/school_records?id=eq.1&select=data`,
           { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` } }
         );
         if (!response.ok) throw new Error("Could not load school data.");
         const rows = await response.json();
         if (!active) return;
 
         if (rows?.[0]?.data) {
           const data = rows[0].data;
           setStudents(data.students || []);
           setTeachers(data.teachers || []);
           setClasses(data.classes || []);
           setStaff(data.staff || []);
           setSubjects(data.subs?.length ? data.subs : DEFAULT_SUBJECTS);
           setBrand({ ...DEFAULT_BRAND, ...(data.brand || {}) });
         }
         setDbStatus("Connected");
       } catch {
         if (active) setDbStatus("Offline");
       }
     }
     loadData();
     return () => { active = false; };
   }, [token]);
   const isTeacher =
     staff.includes(userEmail.toLowerCase()) &&
     userEmail.toLowerCase() !== "admin@oromiaschool.com";
 
   const average = (marks: Marks = {}) => {
     if (!subjects.length) return 0;
     return Math.round(subjects.reduce((sum, subject) => sum + (Number(marks[subject]) || 0), 0) / subjects.length);
   };
 
   const filteredStudents = useMemo(() => students.filter((student) => {
     const matchesGrade = !gradeFilter || student.grade === gradeFilter;
     const matchesSearch = `${student.name} ${student.grade}`.toLowerCase().includes(search.toLowerCase());
     return matchesGrade && matchesSearch;
   }), [students, gradeFilter, search]);
 
   const totalFees = students.reduce((sum, student) => sum + (student.feePaid || 0), 0);
 
   function saveData(
     nextStudents = students,
     nextTeachers = teachers,
     nextClasses = classes,
     nextBrand = brand,
     nextStaff = staff,
     nextSubjects = subjects
   ) {
     if (!token || !SUPABASE_URL || !SUPABASE_KEY) {
       setDbStatus("Not connected");
       return;
     }
     setDbStatus("Saving...");
     localStorage.setItem("school_brand", JSON.stringify(nextBrand));
 
     fetch(`${SUPABASE_URL}/rest/v1/school_records?on_conflict=id`, {
       method: "POST",
       headers: {
         apikey: SUPABASE_KEY,
         Authorization: `Bearer ${token}`,
         "Content-Type": "application/json",
         Prefer: "resolution=merge-duplicates",
       },
       body: JSON.stringify({
         id: 1,
         data: {
           students: nextStudents,
           teachers: nextTeachers,
           classes: nextClasses,
           brand: nextBrand,
           staff: nextStaff,
           subs: nextSubjects,
         },
       }),
     })
       .then((response) => setDbStatus(response.ok ? "Saved" : "Save error"))
       .catch(() => setDbStatus("Save error"));
   }
 
   async function handleLogin(event: FormEvent<HTMLFormElement>) {
     event.preventDefault();
     setError("");
     setSuccessMessage("");
     if (!SUPABASE_URL || !SUPABASE_KEY) {
       setError("Supabase URL or anon key is missing. Check .env.local.");
       return;
     }
     setAuthLoading(true);
     try {
       const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
         method: "POST",
         headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
         body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
       });
       const data = await response.json();
       if (!response.ok || !data.access_token) {
         setError(data.msg || data.error_description || "Login failed. Check your email and password.");
         return;
       }
       localStorage.setItem("sb_token", data.access_token);
       localStorage.setItem("sb_email", email.trim().toLowerCase());
       setToken(data.access_token);
       setUserEmail(email.trim().toLowerCase());
       setPassword("");
       setTab(0);
     } catch {
       setError("Connection error. Please try again.");
     } finally {
       setAuthLoading(false);
     }
   }
 
   async function handleRegister(event: FormEvent<HTMLFormElement>) {
     event.preventDefault();
     setError("");
     setSuccessMessage("");
     if (password.length < 6) {
       setError("Password must contain at least 6 characters.");
       return;
     }
     if (password !== confirmPassword) {
       setError("Passwords do not match.");
       return;
     }
     if (!SUPABASE_URL || !SUPABASE_KEY) {
       setError("Supabase URL or anon key is missing. Check .env.local.");
       return;
     }
     setAuthLoading(true);
     try {
       const response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
         method: "POST",
         headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
         body: JSON.stringify({
           email: email.trim().toLowerCase(),
           password,
           data: { full_name: fullName.trim() },
         }),
       });
       const data = await response.json();
       if (!response.ok) {
         setError(data.msg || data.message || data.error_description || "Registration failed. Please try again.");
         return;
       }
       setPassword("");
       setConfirmPassword("");
       if (data.access_token) {
         localStorage.setItem("sb_token", data.access_token);
         localStorage.setItem("sb_email", email.trim().toLowerCase());
         setToken(data.access_token);
         setUserEmail(email.trim().toLowerCase());
         setTab(0);
       } else {
         setAuthMode("login");
         setSuccessMessage("Registration successful. Check your email to confirm your account, then log in.");
       }
     } catch {
       setError("Connection error. Please try again.");
     } finally {
       setAuthLoading(false);
     }
   }
 
   async function handleForgotPassword(event: FormEvent<HTMLFormElement>) {
     event.preventDefault();
     setError("");
     setSuccessMessage("");
     if (!SUPABASE_URL || !SUPABASE_KEY) {
       setError("Supabase URL or anon key is missing. Check .env.local.");
       return;
     }
     setAuthLoading(true);
     try {
       const recoveryUrl = `${SUPABASE_URL}/auth/v1/recover?redirect_to=${encodeURIComponent(window.location.origin)}`;
       const response = await fetch(recoveryUrl, {
         method: "POST",
         headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
         body: JSON.stringify({ email: email.trim().toLowerCase() }),
       });
       const data = await response.json().catch(() => ({}));
       if (!response.ok) {
         setError(data.msg || data.message || data.error_description || "Could not send the recovery email.");
         return;
       }
       setSuccessMessage("If an account exists for this email, a password recovery link has been sent. Check your inbox.");
     } catch {
       setError("Connection error. Please try again.");
     } finally {
       setAuthLoading(false);
     }
   }
 
   async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
     event.preventDefault();
     setError("");
     setSuccessMessage("");
     if (password.length < 6) {
       setError("Password must contain at least 6 characters.");
       return;
     }
     if (password !== confirmPassword) {
       setError("Passwords do not match.");
       return;
     }
     if (!recoveryToken) {
       setError("Recovery session is missing or expired. Request a new recovery link.");
       return;
     }
     setAuthLoading(true);
     try {
       const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
         method: "PUT",
         headers: {
           apikey: SUPABASE_KEY,
           Authorization: `Bearer ${recoveryToken}`,
           "Content-Type": "application/json",
         },
         body: JSON.stringify({ password }),
       });
       const data = await response.json().catch(() => ({}));
       if (!response.ok) {
         setError(data.msg || data.message || data.error_description || "Could not update the password. Request a new recovery link.");
         return;
       }
       setPassword("");
       setConfirmPassword("");
       setRecoveryToken("");
       setAuthMode("login");
       setSuccessMessage("Your password has been updated. You can now log in with your new password.");
     } catch {
       setError("Connection error. Please try again.");
     } finally {
       setAuthLoading(false);
     }
   }
 
   function signOut() {
     localStorage.removeItem("sb_token");
     localStorage.removeItem("sb_email");
     setToken("");
     setUserEmail("");
     setStudents([]);
     setTeachers([]);
     setClasses([]);
     setStaff([]);
     setTab(0);
   }
 
   function resetStudentForm() {
     setNameInput("");
     setGradeInput(classes[0] || "");
     setMarksInput(Object.fromEntries(subjects.map((subject) => [subject, 80])));
     setEditingStudentId(null);
   }
 
   function handleStudentSubmit(event: FormEvent<HTMLFormElement>) {
     event.preventDefault();
     if (!nameInput.trim() || isTeacher) return;
 
     const grade = (gradeInput || classes[0] || "Grade 10").trim();
     let next: Student[];
     if (editingStudentId !== null) {
       next = students.map((student) => student.id === editingStudentId
         ? { ...student, name: nameInput.trim(), grade, marks: marksInput }
         : student);
     } else {
       next = [...students, {
         id: Date.now(),
         name: nameInput.trim(),
         grade,
         marks: marksInput,
         att: {},
         feeTotal: 0,
         feePaid: 0,
       }];
     }
     setStudents(next);
     saveData(next);
     resetStudentForm();
   }
 
   function handleTeacherSubmit(event: FormEvent<HTMLFormElement>) {
     event.preventDefault();
     const val = nameInput.trim();
     if (!val || teachers.includes(val)) return;
     const next = [...teachers, val];
     setTeachers(next);
     saveData(students, next);
     setNameInput("");
   }
 
   function handleClassSubmit(event: FormEvent<HTMLFormElement>) {
     event.preventDefault();
     const val = nameInput.trim();
     if (!val || classes.includes(val)) return;
     const next = [...classes, val];
     setClasses(next);
     saveData(students, teachers, next);
     setNameInput("");
   }
 
   function handleLogo(event: ChangeEvent<HTMLInputElement>) {
     const file = event.target.files?.[0];
     if (!file) return;
     if (file.size > 500 * 1024) {
       alert("Logo size must be 500KB or less.");
       event.target.value = "";
       return;
     }
     const reader = new FileReader();
     reader.onload = () => {
       if (typeof reader.result === "string") {
         setBrand((current) => ({ ...current, logo: reader.result as string }));
       }
     };
     reader.readAsDataURL(file);
   }
 
   function getRank(student: Student) {
     const sameGrade = students
       .filter((item) => item.grade === student.grade)
       .sort((a, b) => average(b.marks) - average(a.marks));
     return `${sameGrade.findIndex((item) => item.id === student.id) + 1} / ${sameGrade.length}`;
   }
 
   function exportCSV() {
     const headers = ["ID", "Name", "Grade", ...subjects, "Average", "Rank", "Status"];
     const rows = filteredStudents.map((student) => {
       const avg = average(student.marks);
       return [
         student.id,
         `"${student.name.replace(/"/g, '""')}"`,
         `"${student.grade.replace(/"/g, '""')}"`,
         ...subjects.map((subject) => student.marks?.[subject] ?? 0),
         `${avg}%`,
         `"${getRank(student)}"`,
         avg >= 50 ? "PASSED" : "FAILED",
       ].join(",");
     });
     const blob = new Blob([[headers.join(","), ...rows].join("\n")], {
       type: "text/csv;charset=utf-8;",
     });
     const url = window.URL.createObjectURL(blob);
     const link = document.createElement("a");
     link.href = url;
     link.download = `${gradeFilter || "All_Classes"}_Grades_${date}.csv`;
     link.click();
     window.URL.revokeObjectURL(url);
   }
   if (!mounted) return null;
 
   const font = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
   const primaryButton = buttonPrimary(brand.color);
   const selectedStudent = students.find((student) => student.id === idCardId);
   const reportStudent = students.find((student) => student.id === reportId);
   const receiptStudent = students.find((student) => student.id === receiptId);
 
   if (!token) {
     const authTitle = authMode === "register" ? "Create your account" : authMode === "forgot" ? "Reset your password" : authMode === "reset" ? "Choose a new password" : "Welcome back";
     const authSubtitle = authMode === "register" ? "Register first to access the school dashboard." : authMode === "forgot" ? "Enter your email and we will send you a recovery link." : authMode === "reset" ? "Enter and confirm your new password." : "Sign in to continue to your dashboard.";
     const authSubmit = authMode === "register" ? handleRegister : authMode === "forgot" ? handleForgotPassword : authMode === "reset" ? handleResetPassword : handleLogin;
     return (
       <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#F8FAFC,#E2E8F0)", display: "grid", placeItems: "center", padding: 16, fontFamily: font }}>
         <div style={{ width: "100%", maxWidth: 430, background: "#fff", borderRadius: 16, overflow: "hidden", border: "1px solid #E2E8F0", boxShadow: "0 12px 35px rgba(15,23,42,.08)" }}>
           <div style={{ background: "#0F172A", color: "#fff", padding: 22, display: "flex", alignItems: "center", gap: 10 }}>
             {brand.logo && <Image src={brand.logo} alt="School logo" width={40} height={40} unoptimized style={{ objectFit: "contain", borderRadius: 8 }} />}
             <div><div style={{ fontWeight: 800, fontSize: 18 }}>{brand.name}</div><div style={{ color: "#CBD5E1", fontSize: 12 }}>{brand.motto}</div></div>
           </div>
           <form onSubmit={authSubmit} style={{ padding: 24 }}>
             <h2 style={{ margin: "0 0 6px", color: "#0F172A" }}>{authTitle}</h2>
             <p style={{ margin: "0 0 18px", color: "#64748B", fontSize: 13 }}>{authSubtitle}</p>
             {error && <div role="alert" style={{ background: "#FEF2F2", color: "#B91C1C", padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13 }}>{error}</div>}
             {successMessage && <div role="status" style={{ background: "#ECFDF5", color: "#047857", padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13 }}>{successMessage}</div>}
             {authMode === "register" && <>
               <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#0F172A" }}>Full Name</label>
               <input type="text" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} style={inputStyle} />
             </>}
             {authMode !== "reset" && <>
               <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#0F172A" }}>Email</label>
               <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
             </>}
             {(authMode === "register" || authMode === "login") && <>
               <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#0F172A" }}>Password</label>
               <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                 <input type={showPassword ? "text" : "password"} autoComplete={authMode === "register" ? "new-password" : "current-password"} minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 0, marginBottom: 0 }} />
                 <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} style={{ border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 11px", background: "#F8FAFC", cursor: "pointer" }}>{showPassword ? "🙈" : "👁️"}</button>
               </div>
             </>}
             {authMode === "register" && <>
               <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#0F172A" }}>Confirm Password</label>
               <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                 <input type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={6} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 0, marginBottom: 0 }} />
                 <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} style={{ border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 11px", background: "#F8FAFC", cursor: "pointer" }}>{showPassword ? "🙈" : "👁️"}</button>
               </div>
             </>}
             {authMode === "reset" && <>
               <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#0F172A" }}>New Password</label>
               <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                 <input type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 0, marginBottom: 0 }} />
                 <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} style={{ border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 11px", background: "#F8FAFC", cursor: "pointer" }}>{showPassword ? "🙈" : "👁️"}</button>
               </div>
               <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#0F172A" }}>Confirm New Password</label>
               <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                 <input type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={6} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 0, marginBottom: 0 }} />
                 <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} style={{ border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 11px", background: "#F8FAFC", cursor: "pointer" }}>{showPassword ? "🙈" : "👁️"}</button>
               </div>
             </>}
             <button type="submit" disabled={authLoading} style={{ ...primaryButton, width: "100%", padding: 12, opacity: authLoading ? 0.7 : 1 }}>
               {authLoading ? "Please wait..." : authMode === "register" ? "Create Account" : authMode === "forgot" ? "Send Recovery Link" : authMode === "reset" ? "Update Password" : "Sign In"}
             </button>
             <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 8, marginTop: 16, fontSize: 13 }}>
               {authMode === "register" && <span>Already have an account? <button type="button" onClick={() => { setAuthMode("login"); setError(""); setSuccessMessage(""); }} style={{ border: 0, background: "none", color: brand.color, fontWeight: 700, cursor: "pointer" }}>Sign In</button></span>}
               {authMode === "login" && <>
                 <button type="button" onClick={() => { setAuthMode("forgot"); setError(""); setSuccessMessage(""); }} style={{ border: 0, background: "none", color: brand.color, fontWeight: 700, cursor: "pointer" }}>Forgot Password?</button>
                 <span style={{ color: "#94A3B8" }}>·</span>
                 <button type="button" onClick={() => { setAuthMode("register"); setError(""); setSuccessMessage(""); }} style={{ border: 0, background: "none", color: brand.color, fontWeight: 700, cursor: "pointer" }}>Create Account</button>
               </>}
               {(authMode === "forgot" || authMode === "reset") && <button type="button" onClick={() => { setAuthMode("login"); setError(""); setSuccessMessage(""); }} style={{ border: 0, background: "none", color: brand.color, fontWeight: 700, cursor: "pointer" }}>Back to Sign In</button>}
             </div>
           </form>
         </div>
       </div>
     );
   }
 
   if (selectedStudent) {
 const qrData = `Student ID: ${selectedStudent.id}`;
     const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;
     return (
       <div style={{ minHeight: "100vh", background: "#F8FAFC", padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: font }}>
         <style>{`@media print {.no-print{display:none!important}}`}</style>
         <div style={{ width: 340, maxWidth: "100%", background: "#fff", borderRadius: 16, overflow: "hidden", border: "1px solid #CBD5E1", boxShadow: "0 10px 25px rgba(0,0,0,.08)" }}>
           <div style={{ background: brand.color, color: "#fff", padding: 16, display: "flex", alignItems: "center", gap: 10 }}>
             {brand.logo && <Image src={brand.logo} alt="School logo" width={38} height={38} unoptimized style={{ objectFit: "contain", borderRadius: 6, background: "#fff" }} />}
             <div><b>{brand.name}</b><div style={{ fontSize: 11 }}>{brand.address}</div></div>
           </div>
           <div style={{ padding: 18, display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
             <div>
               <b style={{ color: brand.color, fontSize: 10 }}>{t.idCard.toUpperCase()}</b>
               <h3 style={{ margin: "8px 0" }}>{selectedStudent.name}</h3>
               <div>{t.grade}: <b>{selectedStudent.grade}</b></div>
               <div style={{ marginTop: 8, fontSize: 12, color: "#64748B" }}>ID: {selectedStudent.id}</div>
             </div>
             <div style={{ textAlign: "center" }}>
               <Image src={qrUrl} alt="QR code" width={92} height={92} unoptimized />
               <div style={{ fontSize: 9, color: "#64748B" }}>Scan student ID</div>
             </div>
           </div>
           <div style={{ background: "#0F172A", color: "#CBD5E1", fontSize: 10, padding: 10, display: "flex", justifyContent: "space-between" }}><span>{brand.motto}</span><span>{new Date().getFullYear()}</span></div>
         </div>
         <div className="no-print" style={{ display: "flex", gap: 8, marginTop: 18 }}>
           <button type="button" onClick={() => window.print()} style={primaryButton}>{t.print}</button>
           <button type="button" onClick={() => setIdCardId(null)} style={buttonSoft}>{t.back}</button>
         </div>
       </div>
     );
   }
 
   if (reportStudent) {
     const attendanceValues = Object.values(reportStudent.att || {});
     const avg = average(reportStudent.marks);
     return (
       <div style={{ maxWidth: 540, margin: "24px auto", padding: 24, background: "#fff", border: "1px solid #E2E8F0", borderTop: `6px solid ${brand.color}`, borderRadius: 16, fontFamily: font }}>
         <style>{`@media print {.no-print{display:none!important}}`}</style>
         <div style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #E2E8F0", paddingBottom: 14 }}>
           {brand.logo && <Image src={brand.logo} alt="School logo" width={46} height={46} unoptimized />}
           <div><b>{brand.name}</b><div style={{ fontSize: 12, color: "#64748B" }}>{brand.motto} · {brand.address}</div></div>
         </div>
         <h3>{t.report}: {reportStudent.name} ({reportStudent.grade})</h3>
         <div style={{ display: "flex", flexWrap: "wrap", gap: 16, background: "#F8FAFC", padding: 12, borderRadius: 8, fontSize: 13 }}>
           <span>{t.present}: <b>{attendanceValues.filter((value) => value === "Present").length}</b></span>
           <span>{t.absent}: <b>{attendanceValues.filter((value) => value === "Absent").length}</b></span>
           <span>{t.rank}: <b>{getRank(reportStudent)}</b></span>
         </div>
         {subjects.map((subject) => <div key={subject} style={{ display: "flex", justifyContent: "space-between", padding: "9px 4px", borderBottom: "1px solid #F1F5F9" }}><span>{subject}</span><b>{reportStudent.marks?.[subject] ?? 0}%</b></div>)}
         <div style={{ margin: "18px 0", padding: 14, borderRadius: 8, background: avg >= 50 ? "#ECFDF5" : "#FEF2F2", display: "flex", justifyContent: "space-between" }}>
           <b>{t.average}: {avg}%</b><b style={{ color: avg >= 50 ? "#059669" : "#DC2626" }}>{avg >= 50 ? t.passedLabel : t.failedLabel}</b>
         </div>
         <div className="no-print" style={{ display: "flex", gap: 8 }}>
           <button type="button" onClick={() => window.print()} style={primaryButton}>{t.print}</button>
           <button type="button" onClick={() => setReportId(null)} style={buttonSoft}>{t.back}</button>
         </div>
       </div>
     );
   }
 
   if (receiptStudent) {
     const total = receiptStudent.feeTotal || 0;
     const paid = receiptStudent.feePaid || 0;
     const balance = Math.max(0, total - paid);
     return (
       <div style={{ maxWidth: 460, margin: "24px auto", padding: 26, background: "#fff", border: "1px solid #E2E8F0", borderTop: `6px solid ${brand.color}`, borderRadius: 16, fontFamily: font }}>
         <style>{`@media print {.no-print{display:none!important}}`}</style>
         <h2 style={{ marginBottom: 4 }}>{brand.name}</h2>
         <div style={{ color: "#64748B", fontSize: 12, marginBottom: 20 }}>{t.receipt} · {date}</div>
         <p><b>{t.name}:</b> {receiptStudent.name} ({receiptStudent.grade})</p>
         {[["Total", total], [t.paid, paid], [t.balance, balance]].map(([label, value]) => (
           <div key={String(label)} style={{ display: "flex", justifyContent: "space-between", padding: 12, borderTop: "1px solid #E2E8F0" }}><span>{label}</span><b>{Number(value).toLocaleString()} ETB</b></div>
         ))}
         <div className="no-print" style={{ display: "flex", gap: 8, marginTop: 14 }}>
           <button type="button" onClick={() => window.print()} style={primaryButton}>{t.print}</button>
           <button type="button" onClick={() => setReceiptId(null)} style={buttonSoft}>{t.back}</button>
         </div>
       </div>
     );
   }
    const tabVisible = (index: number) => !isTeacher || [0, 4, 5].includes(index);
   const gradeOptions = Array.from(new Set([...classes, ...students.map((student) => student.grade)]));
 
   function updateAttendance(student: Student, value: string) {
     const next = students.map((item) => item.id === student.id
       ? { ...item, att: { ...(item.att || {}), [date]: value } }
       : item);
     setStudents(next);
     saveData(next);
   }
 
   function updateFee(student: Student, field: "feeTotal" | "feePaid", value: number) {
     const next = students.map((item) => item.id === student.id
       ? { ...item, [field]: Math.max(0, value) }
       : item);
     setStudents(next);
     saveData(next);
   }
 
   return (
     <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: font, color: "#0F172A" }}>
       <header style={{ background: "#0F172A", color: "#fff", padding: "14px 18px" }}>
         <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
           <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
             {brand.logo && <Image src={brand.logo} alt="School logo" width={38} height={38} unoptimized style={{ borderRadius: 8, objectFit: "contain" }} />}
             <div>
               <div style={{ fontWeight: 800, fontSize: 18 }}>{brand.name}</div>
               <div style={{ color: "#CBD5E1", fontSize: 11 }}>{brand.motto}</div>
             </div>
           </div>
           <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
             <span style={{ fontSize: 11, color: "#CBD5E1" }}>{t.database}: {dbStatus}</span>
             <button type="button" onClick={signOut} style={{ ...buttonSoft, background: "#334155", color: "#fff", borderColor: "#475569" }}>{t.signOut}</button>
           </div>
         </div>
       </header>
 
       <nav style={{ background: "#fff", borderBottom: "1px solid #E2E8F0", padding: "8px 12px", overflowX: "auto" }}>
         <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", gap: 6, minWidth: "max-content" }}>
           {t.tabs.map((label, index) => tabVisible(index) && (
             <button type="button" key={label} onClick={() => setTab(index)} style={{
               border: 0, borderRadius: 8, padding: "10px 13px", cursor: "pointer",
               background: tab === index ? brand.color : "transparent",
               color: tab === index ? "#fff" : "#475569", fontWeight: 700, fontSize: 12,
             }}>{label}</button>
           ))}
         </div>
       </nav>
 
       <main style={{ maxWidth: 1120, margin: "0 auto", padding: 18 }}>
         <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
           <h2 style={{ margin: 0, fontSize: 22 }}>{t.tabs[tab]}</h2>
           <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
             <input placeholder={t.search} value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, width: 190, margin: 0 }} />
             {tab !== 0 && (
               <select value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)} style={{ padding: "9px 10px", border: "1px solid #CBD5E1", borderRadius: 8, background: "#fff" }}>
                 <option value="">{t.allClasses}</option>
                 {gradeOptions.map((grade) => <option key={grade} value={grade}>{grade}</option>)}
               </select>
             )}
             {tab === 5 && filteredStudents.length > 0 && (
               <button type="button" onClick={exportCSV} style={primaryButton}>↓ {t.export}</button>
             )}
           </div>
         </div>
 
         {tab === 0 && (
           <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12 }}>
             {[
               [t.students, students.length, brand.color],
               [t.teachers, teachers.length, "#0284C7"],
               [t.passed, students.filter((student) => average(student.marks) >= 50).length, "#059669"],
               ...(!isTeacher ? [[t.fees, `${totalFees.toLocaleString()} ETB`, "#D97706"]] : []),
             ].map(([label, value, color]) => (
               <div key={String(label)} style={{ ...panel, borderLeft: `4px solid ${color}` }}>
                 <div style={{ fontSize: 12, color: "#64748B", fontWeight: 700 }}>{label}</div>
                 <div style={{ fontSize: 27, fontWeight: 800, marginTop: 6, color: String(color) }}>{value}</div>
               </div>
             ))}
           </div>
         )}
 
         {!isTeacher && tab === 1 && (
           <form onSubmit={handleStudentSubmit} style={panel}>
             <h3 style={{ marginTop: 0 }}>{editingStudentId ? t.update : t.add}</h3>
             <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
               <input required placeholder={t.name} value={nameInput} onChange={(e) => setNameInput(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 180, margin: 0 }} />
               {classes.length > 0
                 ? <select value={gradeInput || classes[0]} onChange={(e) => setGradeInput(e.target.value)} style={{ padding: 10, border: "1px solid #CBD5E1", borderRadius: 8 }}>{classes.map((grade) => <option key={grade} value={grade}>{grade}</option>)}</select>
                 : <input placeholder={t.grade} value={gradeInput} onChange={(e) => setGradeInput(e.target.value)} style={{ ...inputStyle, width: 140, margin: 0 }} />}
               <button type="submit" style={primaryButton}>{editingStudentId ? t.update : t.add}</button>
               {editingStudentId !== null && <button type="button" onClick={resetStudentForm} style={buttonSoft}>{t.cancel}</button>}
             </div>
             <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 10, marginTop: 14 }}>
               {subjects.map((subject) => (
                 <label key={subject} style={{ fontSize: 12, fontWeight: 700 }}>
                   {subject}
                   <input type="number" min={0} max={100} value={marksInput[subject] ?? 0} onChange={(e) => setMarksInput((current) => ({ ...current, [subject]: Math.min(100, Math.max(0, Number(e.target.value) || 0)) }))} style={{ ...inputStyle, margin: "5px 0 0" }} />
                 </label>
               ))}
             </div>
           </form>
         )}
 
         {!isTeacher && tab === 1 && filteredStudents.map((student) => (
           <div key={student.id} style={{ ...panel, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
             <div>
               <strong>{student.name}</strong>
               <div style={{ color: "#64748B", fontSize: 12 }}>{student.grade} · ID: {student.id}</div>
             </div>
             <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
               <button type="button" onClick={() => setIdCardId(student.id)} style={{ ...primaryButton, background: "#0284C7" }}>ID Card</button>
               <button type="button" onClick={() => { setEditingStudentId(student.id); setNameInput(student.name); setGradeInput(student.grade); setMarksInput(student.marks || {}); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={buttonSoft}>{t.edit}</button>
               <button type="button" onClick={() => { if (window.confirm(`Delete ${student.name}?`)) { const next = students.filter((item) => item.id !== student.id); setStudents(next); saveData(next); } }} style={buttonDanger}>{t.delete}</button>
             </div>
           </div>
         ))}
         {!isTeacher && tab === 1 && filteredStudents.length === 0 && <p>{t.noStudents}</p>}
 
         {!isTeacher && (tab === 2 || tab === 3) && (
           <>
             <form onSubmit={tab === 2 ? handleTeacherSubmit : handleClassSubmit} style={panel}>
               <div style={{ display: "flex", gap: 8 }}>
                 <input required placeholder={tab === 2 ? "Teacher name" : "Class name (e.g. Grade 10)"} value={nameInput} onChange={(e) => setNameInput(e.target.value)} style={{ ...inputStyle, margin: 0, flex: 1 }} />
                 <button type="submit" style={primaryButton}>{t.add}</button>
               </div>
             </form>
             {(tab === 2 ? teachers : classes).map((item) => (
               <div key={item} style={{ ...panel, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                 <strong>{item}</strong>
                 <button type="button" onClick={() => {
                   if (tab === 2) {
                     const next = teachers.filter((value) => value !== item);
                     setTeachers(next); saveData(students, next);
                   } else {
                     const next = classes.filter((value) => value !== item);
                     setClasses(next); saveData(students, teachers, next);
                   }
                 }} style={buttonDanger}>{t.delete}</button>
               </div>
             ))}
           </>
         )}
         {tab === 4 && (
           <>
             <div style={{ ...panel, display: "flex", alignItems: "center", gap: 10 }}>
               <label style={{ fontWeight: 700, fontSize: 13 }}>Date:</label>
               <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: 8, border: "1px solid #CBD5E1", borderRadius: 8 }} />
             </div>
             {filteredStudents.map((student) => {
               const status = student.att?.[date];
               return (
                 <div key={student.id} style={{ ...panel, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                   <div>
                     <strong>{student.name}</strong>
                     <div style={{ color: "#64748B", fontSize: 12 }}>
                       {student.grade} · {status === "Present" ? t.present : status === "Absent" ? t.absent : t.unmarked}
                     </div>
                   </div>
                   <div style={{ display: "flex", gap: 6 }}>
                     <button type="button" onClick={() => updateAttendance(student, "Present")} style={status === "Present" ? { ...primaryButton, background: "#059669" } : buttonSoft}>
                       {t.present}
                     </button>
                     <button type="button" onClick={() => updateAttendance(student, "Absent")} style={status === "Absent" ? { ...primaryButton, background: "#DC2626" } : buttonDanger}>
                       {t.absent}
                     </button>
                   </div>
                 </div>
               );
             })}
           </>
         )}
 
         {tab === 5 && filteredStudents.map((student) => {
           const avg = average(student.marks);
           const editing = editingMarksId === student.id;
           return (
             <div key={student.id} style={panel}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                 <div>
                   <strong>{student.name}</strong> <span style={{ color: "#64748B", fontSize: 12 }}>({student.grade})</span>
                   <div style={{ fontSize: 13, marginTop: 5 }}>
                     {t.average}: <strong>{avg}%</strong> · {t.rank}: <strong style={{ color: brand.color }}>{getRank(student)}</strong> · <strong style={{ color: avg >= 50 ? "#059669" : "#DC2626" }}>{avg >= 50 ? t.passedLabel : t.failedLabel}</strong>
                   </div>
                 </div>
                 <div style={{ display: "flex", gap: 6 }}>
                   <button type="button" onClick={() => { setEditingMarksId(editing ? null : student.id); setEditingMarks(student.marks || {}); }} style={buttonSoft}>
                     {editing ? t.cancel : t.editMarks}
                   </button>
                   <button type="button" onClick={() => setReportId(student.id)} style={primaryButton}>
                     {t.report}
                   </button>
                 </div>
               </div>
               {editing && (
                 <div style={{ marginTop: 14, borderTop: "1px solid #E2E8F0", paddingTop: 12 }}>
                   <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 10 }}>
                     {subjects.map((subject) => (
                       <label key={subject} style={{ fontSize: 12, fontWeight: 700 }}>
                         {subject}
                         <input
                           type="number"
                           min={0}
                           max={100}
                           value={editingMarks[subject] ?? 0}
                           onChange={(e) => setEditingMarks((current) => ({ ...current, [subject]: Math.min(100, Math.max(0, Number(e.target.value) || 0)) }))}
                           style={{ ...inputStyle, margin: "5px 0 0" }}
                         />
                       </label>
                     ))}
                   </div>
                   <button type="button" onClick={() => { const next = students.map((item) => item.id === student.id ? { ...item, marks: editingMarks } : item); setStudents(next); saveData(next); setEditingMarksId(null); }} style={primaryButton}>
                     {t.saveMarks}
                   </button>
                 </div>
               )}
             </div>
           );
         })}
 
         {!isTeacher && tab === 6 && filteredStudents.map((student) => {
           const total = student.feeTotal || 0;
           const paid = student.feePaid || 0;
           const balance = Math.max(0, total - paid);
           return (
             <div key={student.id} style={{ ...panel, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
               <div>
                 <strong>{student.name}</strong>
                 <div style={{ color: balance > 0 ? "#DC2626" : "#059669", fontSize: 12, marginTop: 4 }}>
                   {t.balance}: {balance.toLocaleString()} ETB
                 </div>
               </div>
               <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                 <label style={{ fontSize: 11, fontWeight: 700 }}>
                   {t.totalFee}
                   <input type="number" min={0} value={total} onChange={(e) => updateFee(student, "feeTotal", Number(e.target.value) || 0)} style={{ width: 95, display: "block", padding: 7, border: "1px solid #CBD5E1", borderRadius: 6 }} />
                 </label>
                 <label style={{ fontSize: 11, fontWeight: 700 }}>
                   {t.paid}
                   <input type="number" min={0} value={paid} onChange={(e) => updateFee(student, "feePaid", Number(e.target.value) || 0)} style={{ width: 95, display: "block", padding: 7, border: "1px solid #CBD5E1", borderRadius: 6 }} />
                 </label>
                 <button type="button" onClick={() => setReceiptId(student.id)} style={primaryButton}>{t.receipt}</button>
               </div>
             </div>
           );
         })}
          {!isTeacher && tab === 7 && (
           <>
             <form onSubmit={(e) => { e.preventDefault(); saveData(students, teachers, classes, brand, staff, subjects); }} style={panel}>
               <h3 style={{ marginTop: 0 }}>{t.branding}</h3>
               <input placeholder="School name" value={brand.name} onChange={(e) => setBrand({ ...brand, name: e.target.value })} style={inputStyle} />
               <input placeholder="Motto" value={brand.motto} onChange={(e) => setBrand({ ...brand, motto: e.target.value })} style={inputStyle} />
               <input placeholder="Address" value={brand.address} onChange={(e) => setBrand({ ...brand, address: e.target.value })} style={inputStyle} />
               <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
                 <label style={{ fontSize: 12, fontWeight: 700 }}>
                   Theme color
                   <input type="color" value={brand.color} onChange={(e) => setBrand({ ...brand, color: e.target.value })} style={{ display: "block", width: 55, height: 35 }} />
                 </label>
                 <label style={{ fontSize: 12, fontWeight: 700 }}>
                   School logo
                   <input type="file" accept="image/*" onChange={handleLogo} style={{ display: "block", marginTop: 5 }} />
                 </label>
                 {brand.logo && <Image src={brand.logo} alt="Logo preview" width={48} height={48} unoptimized style={{ objectFit: "contain" }} />}
               </div>
               <button type="submit" style={primaryButton}>{t.saveBranding}</button>
             </form>
 
             <form onSubmit={(e) => {
               e.preventDefault();
               const value = newSubject.trim();
               if (!value || subjects.includes(value)) return;
               const next = [...subjects, value];
               setSubjects(next); saveData(students, teachers, classes, brand, staff, next); setNewSubject("");
             }} style={panel}>
               <h3 style={{ marginTop: 0 }}>{t.subjects}</h3>
               <div style={{ display: "flex", gap: 8 }}>
                 <input placeholder={t.subjectName} value={newSubject} onChange={(e) => setNewSubject(e.target.value)} style={{ ...inputStyle, margin: 0, flex: 1 }} />
                 <button type="submit" style={primaryButton}>{t.add}</button>
               </div>
               <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                 {subjects.map((subject) => (
                   <span key={subject} style={{ background: "#F1F5F9", borderRadius: 8, padding: "6px 9px", fontSize: 12, display: "flex", alignItems: "center", gap: 7 }}>
                     {subject}
                     <button type="button" aria-label={`Remove ${subject}`} onClick={() => { const next = subjects.filter((item) => item !== subject); setSubjects(next); saveData(students, teachers, classes, brand, staff, next); }} style={{ border: 0, color: "#DC2626", background: "transparent", cursor: "pointer", fontWeight: 800 }}>×</button>
                   </span>
                 ))}
               </div>
             </form>
 
             <form onSubmit={(e) => {
               e.preventDefault();
               const value = newStaff.trim().toLowerCase();
               if (!value || staff.includes(value)) return;
               const next = [...staff, value];
               setStaff(next); saveData(students, teachers, classes, brand, next, subjects); setNewStaff("");
             }} style={panel}>
               <h3 style={{ marginTop: 0 }}>{t.staff}</h3>
               <div style={{ display: "flex", gap: 8 }}>
                 <input type="email" required placeholder="Staff email address" value={newStaff} onChange={(e) => setNewStaff(e.target.value)} style={{ ...inputStyle, margin: 0, flex: 1 }} />
                 <button type="submit" style={primaryButton}>{t.addStaff}</button>
               </div>
             </form>
 
             {staff.map((member) => (
               <div key={member} style={{ ...panel, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                 <strong>{member}</strong>
                 <button type="button" onClick={() => { const next = staff.filter((item) => item !== member); setStaff(next); saveData(students, teachers, classes, brand, next, subjects); }} style={buttonDanger}>{t.remove}</button>
               </div>
             ))}
           </>
         )}
       </main>
 
       <footer style={{ textAlign: "center", color: "#94A3B8", fontSize: 11, padding: 20 }}>
         {brand.name} · {new Date().getFullYear()}
       </footer>
     </div>
   );
 }
  