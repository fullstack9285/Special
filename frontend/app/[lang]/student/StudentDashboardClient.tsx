"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  BookOpen, Clock, Calendar, CheckSquare, Award, MessageSquare, Send, X,
  User, CheckCircle2, ChevronRight, PlusCircle, Sparkles, BookMarked,
  FileText, Upload, Brain, HelpCircle, RefreshCw, BarChart2, ShieldAlert
} from "lucide-react";
import { authApi, classesApi, aiApi } from "../../../lib/api";

interface StudentDashboardClientProps {
  lang: string;
  dictionary: any;
}

export default function StudentDashboardClient({ lang, dictionary }: StudentDashboardClientProps) {
  const t = dictionary.dashboard.student;
  
  // App States
  const [user, setUser] = useState<any>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [classMaterials, setClassMaterials] = useState<any[]>([]);
  const [classTests, setClassTests] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"materials" | "tests" | "homework">("materials");
  const [apiMode, setApiMode] = useState<"live" | "mock">("mock");

  // Homework checker states
  const [homeworkText, setHomeworkText] = useState("");
  const [homeworkSubject, setHomeworkSubject] = useState("");
  const [checkingHomework, setCheckingHomework] = useState(false);
  const [homeworkResult, setHomeworkResult] = useState<any>(null);

  // Test Taker States
  const [activeTest, setActiveTest] = useState<any>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submittingTest, setSubmittingTest] = useState(false);
  const [testScoreResult, setTestScoreResult] = useState<any>(null);

  // Chat/Tutor Modal States
  const [activeChatTutor, setActiveChatTutor] = useState<any>(null);
  const [messageText, setMessageText] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "tutor"; text: string; time: string }>>([]);

  // Mock checklist state
  const [tasks, setTasks] = useState([
    { id: 1, title: lang === "az" ? "Diferensial tənliklər tapşırıq 4, 5" : "Differential equations homework 4, 5", subject: "Mathematics", done: false },
    { id: 2, title: lang === "az" ? "Termodinamika mövzusunun testlərinə hazırlıq" : "Thermodynamics test practice sheet", subject: "Physics", done: true },
    { id: 3, title: lang === "az" ? "İngilis dilində esse yazmaq (300 söz)" : "Write English essay (300 words)", subject: "English", done: false },
  ]);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  // Initial Load
  useEffect(() => {
    // 1. Get user profile
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        // Fetch from API
        authApi.me()
          .then((res) => {
            setUser(res.data);
            setApiMode("live");
          })
          .catch(() => {
            setUser({ name: "Farid Mammadov", email: "farid@learnova.com", role: "student" });
          });
      }
    }

    // 2. Fetch classes from API
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await classesApi.getAll();
      setClasses(response.data || []);
      setApiMode("live");
    } catch (err) {
      console.warn("Backend down. Loading mock classes for Student view.");
      setApiMode("mock");
      // Load fallback mock classes
      setClasses([
        { id: "c-1", name: "Mathematics 101", code: "MATH101", teacher: "Aysel Mammadova", description: "Foundations of modern algebra and analysis." },
        { id: "c-2", name: "General Physics I", code: "PHYS101", teacher: "Rashad Aliyev", description: "Mechanics, kinematics, and thermodynamics." },
        { id: "c-3", name: "Academic English", code: "ENGL201", teacher: "Leyla Huseynova", description: "Advanced academic writing and speech." },
      ]);
    }
  };

  // When a class is selected, load its materials and tests
  useEffect(() => {
    if (selectedClass) {
      fetchClassDetails(selectedClass.id);
    }
  }, [selectedClass]);

  const fetchClassDetails = async (classId: string) => {
    try {
      const materialsRes = await classesApi.getMaterials(classId);
      setClassMaterials(materialsRes.data || []);
      
      const testsRes = await aiApi.getClassTests(classId);
      setClassTests(testsRes.data || []);
    } catch (err) {
      // Load mock items for the class details
      setClassMaterials([
        { id: "m-1", name: "Syllabus_2026.pdf", type: "pdf", size: "1.2 MB", date: "2026-05-15" },
        { id: "m-2", name: "Chapter_1_Notes.pdf", type: "pdf", size: "4.5 MB", date: "2026-05-20" },
        { id: "m-3", name: "Useful_Formulas.docx", type: "docx", size: "280 KB", date: "2026-05-25" },
      ]);

      setClassTests([
        { 
          id: "t-1", 
          title: "Introduction Quiz", 
          duration: "15 mins",
          questionsCount: 3, 
          questions: [
            { q: "What is the derivative of x^2?", a: ["2", "x", "2x", "x/2"], correct: 2 },
            { q: "Find value of log10(100):", a: ["1", "2", "10", "100"], correct: 1 },
            { q: "Simplify 5 + 3 * 2:", a: ["16", "11", "10", "21"], correct: 1 },
          ]
        },
        { 
          id: "t-2", 
          title: "Midterm Evaluation Prep", 
          duration: "30 mins",
          questionsCount: 2, 
          questions: [
            { q: "Solve for x: 3x - 7 = 8", a: ["3", "5", "15", "1"], correct: 1 },
            { q: "What is the square root of 144?", a: ["12", "14", "16", "10"], correct: 0 },
          ]
        },
      ]);
    }
  };

  // Uploading material simulation/call
  const handleUploadMaterial = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !selectedClass) return;
    const file = e.target.files[0];
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      await classesApi.uploadMaterial(selectedClass.id, formData);
      fetchClassDetails(selectedClass.id); // Refresh
    } catch (err) {
      console.warn("Uploading file failed on backend, simulating upload...");
      // Simulate file upload locally
      const mockFile = {
        id: `m-${Date.now()}`,
        name: file.name,
        type: file.name.split(".").pop() || "unknown",
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        date: new Date().toISOString().split("T")[0]
      };
      setClassMaterials(prev => [...prev, mockFile]);
    }
  };

  // AI Homework check
  const handleCheckHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeworkText.trim()) return;

    setCheckingHomework(true);
    setHomeworkResult(null);

    try {
      const res = await aiApi.checkHomework({
        classId: selectedClass?.id || "c-1",
        content: homeworkText,
        subject: homeworkSubject || selectedClass?.name || "General"
      });
      setHomeworkResult(res.data);
    } catch (err) {
      // Mock AI Evaluation
      setTimeout(() => {
        setHomeworkResult({
          score: 82,
          feedback: lang === "az"
            ? "Mükəmməl cəhd! Riyazi düsturlar düzgündür, lakin 2-ci mərhələdəki riyazi sadələşdirmədə kiçik bir hesablama səhvi var. Zəhmət olmasa, mötərizələrin açılması qaydalarına diqqət yetirin."
            : "Great attempt! The overall derivation is correct, but there is a slight sign mistake in step 2 during simplification. Double-check your algebraic equations.",
          suggestions: [
            lang === "az" ? "İşarələrin vurulması qaydasını təkrar etmək" : "Review rules for negative signs",
            lang === "az" ? "Mötərizələri açarkən diqqətli olmaq" : "Double check equation expansion step by step"
          ]
        });
        setCheckingHomework(false);
      }, 1500);
    } finally {
      setCheckingHomework(false);
    }
  };

  // Submit test taker
  const handleAnswerSelect = (qIdx: number, oIdx: number) => {
    setSelectedAnswers(prev => ({ ...prev, [qIdx]: oIdx }));
  };

  const handleSubmitTest = async () => {
    if (!activeTest) return;
    setSubmittingTest(true);

    // Calculate score
    let correctCount = 0;
    activeTest.questions.forEach((q: any, idx: number) => {
      if (selectedAnswers[idx] === q.correct) {
        correctCount++;
      }
    });
    const finalScore = Math.round((correctCount / activeTest.questions.length) * 100);

    try {
      await aiApi.submitTest(activeTest.id, finalScore, JSON.stringify(selectedAnswers));
    } catch (err) {
      console.warn("Submitting test results online failed. Showing simulated result.");
    }

    setTimeout(() => {
      setTestScoreResult({
        score: finalScore,
        correct: correctCount,
        total: activeTest.questions.length
      });
      setSubmittingTest(false);
    }, 1000);
  };

  // Checklist Actions
  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setTasks([
      ...tasks,
      { id: Date.now(), title: newTaskTitle, subject: selectedClass?.name || "General", done: false }
    ]);
    setNewTaskTitle("");
  };

  // Quick chat responses
  const openChat = (tutorName: string) => {
    setActiveChatTutor({ name: tutorName });
    setChatMessages([
      { 
        sender: "tutor", 
        text: lang === "az" 
          ? `Salam! Dərslərlə bağlı hər hansı sualınız var?` 
          : `Hello! Do you have any questions regarding our upcoming class?`, 
        time: "10:30" 
      }
    ]);
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    const userMsg = { sender: "user" as const, text: messageText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setChatMessages(prev => [...prev, userMsg]);
    setMessageText("");

    setTimeout(() => {
      setChatMessages(prev => [
        ...prev,
        {
          sender: "tutor",
          text: lang === "az"
            ? `Təşəkkür edirəm. Mesajınızı aldım! Gələn dərsimizdə bu məsələni müzakirə edəcəyik.`
            : `Thank you. I received your message! We will definitely go over this question during our class.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1200);
  };

  const progressPercent = Math.round((tasks.filter(t => t.done).length / tasks.length) * 100) || 0;

  return (
    <div className="container-page py-8 space-y-8 animate-fade-in">
      
      {/* API Status Indicator */}
      <div className="flex justify-between items-center bg-white border border-gray-100 p-3 rounded-xl shadow-xs">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${apiMode === "live" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
          <span className="text-xs font-bold text-gray-700">
            {apiMode === "live" 
              ? (lang === "az" ? "Məlumat bazası: Aktiv (Live API)" : "Database Mode: Live API Connected") 
              : (lang === "az" ? "Məlumat bazası: Oflayn (Mock Fallback)" : "Database Mode: Offline Mock Fallback")}
          </span>
        </div>
        <button 
          onClick={fetchClasses} 
          className="p-1.5 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-gray-600 transition-all cursor-pointer"
          title="Reload API"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Welcome Banner (Polished Light Theme) */}
      <div className="bg-gradient-to-r from-blue-50/50 via-indigo-50/25 to-white text-gray-850 rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-xs border border-blue-100/50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_120%,rgba(37,99,235,0.04),transparent_60%)]" />
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Learnova Classroom
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
              {t.welcome}, <span className="text-blue-650">{user?.name || "Farid Mammadov"}</span>!
            </h1>
            <p className="text-gray-500 text-xs md:text-sm max-w-lg leading-relaxed font-semibold">
              {lang === "az" 
                ? "Dərslərini izlə, süni intellekt testləri və tapşırıq yoxlanışından yararlan." 
                : "Manage your classes, leverage AI tests, and check homework instantly."}
            </p>
          </div>
          
          <div className="flex items-center gap-4 bg-white border border-gray-150 rounded-2xl p-4 shadow-xs w-full md:w-auto">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-base shadow-2xs">
              FM
            </div>
            <div className="text-left">
              <div className="font-bold text-sm text-gray-900">{user?.name || "Farid Mammadov"}</div>
              <div className="text-2xs text-gray-400 font-semibold mt-0.5">{user?.email || "farid@learnova.com"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Clock, label: t.stats.hours, value: "24.5 hrs", color: "text-blue-600 bg-blue-50 border-blue-100" },
          { icon: Calendar, label: t.stats.lessons, value: `${classes.length} classes`, color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
          { icon: Award, label: t.stats.points, value: "1,420 XP", color: "text-amber-600 bg-amber-50 border-amber-100" },
          { icon: BookOpen, label: t.stats.tutors, value: `${classes.length} Tutors`, color: "text-purple-600 bg-purple-50 border-purple-100" },
        ].map((stat, i) => (
          <div key={i} className="p-5 rounded-2xl border border-gray-100 bg-white flex items-center gap-4 shadow-sm">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${stat.color.split(" ")[0]} ${stat.color.split(" ")[1]}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 leading-tight">{stat.value}</div>
              <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Classes list & Classroom detailed view */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Virtual Classrooms Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              {lang === "az" ? "Mənim Virtual Dərslərim" : "My Virtual Classrooms"}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {classes.map((cls) => (
                <div 
                  key={cls.id} 
                  onClick={() => setSelectedClass(cls)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer text-left ${
                    selectedClass?.id === cls.id 
                      ? "bg-blue-50 border-blue-300 text-blue-900 ring-1 ring-blue-400" 
                      : "bg-white border-gray-100 hover:border-gray-250 shadow-xs"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-2xs font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700">{cls.code}</span>
                    <span className="text-[10px] text-blue-600 font-bold">{lang === "az" ? "Aktiv" : "Active"}</span>
                  </div>
                  <h3 className="font-bold text-sm text-gray-800">{cls.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">Instructor: {cls.teacher || "Tutor"}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Classroom Area - Loads when selected */}
          {selectedClass && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-md overflow-hidden animate-fade-in">
              {/* Header */}
              <div className="bg-gray-900 text-white p-5 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold">{selectedClass.name}</h2>
                  <p className="text-2xs text-gray-400 mt-0.5">Teacher: {selectedClass.teacher}</p>
                </div>
                <button 
                  onClick={() => setSelectedClass(null)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-gray-100 bg-gray-50/50">
                {[
                  { value: "materials", label: lang === "az" ? "Dərs Materialları" : "Materials", icon: FileText },
                  { value: "tests", label: lang === "az" ? "AI Testləri" : "AI Tests", icon: Brain },
                  { value: "homework", label: lang === "az" ? "AI Ev Tapşırığı Yoxlanışı" : "AI Homework Check", icon: Sparkles },
                ].map((tab) => (
                  <button
                    key={tab.value}
                    onClick={() => setActiveTab(tab.value as any)}
                    className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer transition-all ${
                      activeTab === tab.value
                        ? "border-blue-600 text-blue-600 bg-white"
                        : "border-transparent text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Contents */}
              <div className="p-6">
                
                {/* 1. Materials Tab */}
                {activeTab === "materials" && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-bold text-gray-800">
                        {lang === "az" ? "Dərs Faylları" : "Shared Class Documents"}
                      </h3>
                      <label className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all shadow-xs">
                        <Upload className="w-3.5 h-3.5" />
                        {lang === "az" ? "Fayl Yüklə" : "Upload File"}
                        <input type="file" onChange={handleUploadMaterial} className="hidden" />
                      </label>
                    </div>

                    <div className="divide-y divide-gray-50">
                      {classMaterials.map((mat) => (
                        <div key={mat.id} className="py-3 flex justify-between items-center text-xs">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-gray-50 rounded-lg flex items-center justify-center text-gray-500 shrink-0 border border-gray-100">
                              <FileText className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-semibold text-gray-800">{mat.name}</div>
                              <div className="text-3xs text-gray-400 mt-0.5">{mat.size} • Uploaded {mat.date}</div>
                            </div>
                          </div>
                          <a 
                            href="#" 
                            onClick={(e) => e.preventDefault()}
                            className="text-xs font-bold text-blue-600 hover:underline"
                          >
                            Download
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. AI Tests Tab */}
                {activeTab === "tests" && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-gray-800">
                      {lang === "az" ? "Süni İntellekt tərəfindən yaradılmış testlər" : "AI Assessment Quizzes"}
                    </h3>

                    <div className="grid grid-cols-1 gap-3">
                      {classTests.map((test) => (
                        <div key={test.id} className="p-4 bg-gray-50 border border-gray-100 rounded-xl flex justify-between items-center">
                          <div>
                            <h4 className="font-semibold text-gray-900 text-xs">{test.title}</h4>
                            <p className="text-3xs text-gray-500 mt-1">{test.questionsCount} MCQs • Duration: {test.duration}</p>
                          </div>
                          <button
                            onClick={() => {
                              setActiveTest(test);
                              setSelectedAnswers({});
                              setTestScoreResult(null);
                            }}
                            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-2xs font-semibold cursor-pointer"
                          >
                            {lang === "az" ? "Testə Başla" : "Start Test"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. AI Homework check tab */}
                {activeTab === "homework" && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-sm font-bold text-gray-800">
                        {lang === "az" ? "Süni İntellekt Ev Tapşırığı Yoxlayıcısı" : "AI Homework Assessment Platform"}
                      </h3>
                      <p className="text-3xs text-gray-450 mt-0.5">
                        {lang === "az" 
                          ? "Yazınızı və ya tapşırığınızı daxil edin, AI səhvlərinizi düzəldib rəy və qiymət versin."
                          : "Input your text/derivation response. AI will analyze details, provide immediate correction grades, and explain suggestions."}
                      </p>
                    </div>

                    <form onSubmit={handleCheckHomework} className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                          {lang === "az" ? "Fənn / Mövzu" : "Topic / Target"}
                        </label>
                        <input
                          type="text"
                          value={homeworkSubject}
                          onChange={(e) => setHomeworkSubject(e.target.value)}
                          placeholder="e.g. Physics Thermodynamics Homework 2"
                          className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:bg-white focus:border-blue-600 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                          {lang === "az" ? "Cavab Mətni" : "Your Homework Answer Text"}
                        </label>
                        <textarea
                          rows={4}
                          value={homeworkText}
                          onChange={(e) => setHomeworkText(e.target.value)}
                          placeholder="Type or paste your formulas, text, equations, or derivations..."
                          className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:bg-white focus:border-blue-600 transition-all font-mono"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={checkingHomework}
                        className="w-full flex items-center justify-center gap-2 h-10 bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
                      >
                        {checkingHomework ? (
                          <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                        ) : (
                          <>
                            <Brain className="w-4 h-4" />
                            {lang === "az" ? "Ev Tapşırığını Yoxla" : "Evaluate Homework"}
                          </>
                        )}
                      </button>
                    </form>

                    {/* AI Feedback Output */}
                    {homeworkResult && (
                      <div className="p-5 bg-blue-50 border border-blue-100 rounded-xl space-y-3 animate-fade-in">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-blue-900 uppercase tracking-wide flex items-center gap-1.5">
                            <Brain className="w-4.5 h-4.5 text-blue-600" />
                            AI Evaluation
                          </span>
                          <span className="text-sm font-bold text-blue-800 bg-white border border-blue-200 px-3 py-1 rounded-xl">
                            {lang === "az" ? "Qiymət:" : "Score:"} {homeworkResult.score}/100
                          </span>
                        </div>
                        <p className="text-xs text-blue-900 leading-relaxed font-medium">
                          {homeworkResult.feedback}
                        </p>
                        <div className="pt-2 border-t border-blue-200/50">
                          <h4 className="text-2xs font-bold text-blue-900 uppercase mb-1.5">Suggestions:</h4>
                          <ul className="list-disc pl-4 text-xs text-blue-850 space-y-1">
                            {homeworkResult.suggestions.map((s: string, idx: number) => (
                              <li key={idx}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Countdown Schedule Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-50">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                {t.nextLesson}
              </h2>
            </div>
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  AM
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">Aysel Mammadova</h3>
                  <p className="text-xs text-gray-500">Mathematics • Algebra & Calculus</p>
                </div>
              </div>
              <div className="text-left md:text-right text-xs">
                <div className="font-semibold text-gray-900">Today, 18:00 - 19:00</div>
                <div className="text-gray-400 mt-0.5">Online Zoom Session</div>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => openChat("Aysel Mammadova")}
                className="w-full py-2.5 bg-gray-150 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                {lang === "az" ? "Tutor ilə Söhbət" : "Chat with Instructor"}
              </button>
            </div>
          </div>
        </div>

        {/* Right checklist & Sidebar */}
        <div className="space-y-6">
          {/* Homework checklist tracker */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-gray-900 text-sm tracking-wide uppercase">{t.tasks}</h3>
                <div className="w-32 bg-gray-100 h-1.5 rounded-full overflow-hidden mt-1.5">
                  <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                {progressPercent}%
              </span>
            </div>

            <div className="space-y-2">
              {tasks.map(task => (
                <div 
                  key={task.id} 
                  onClick={() => toggleTask(task.id)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                    task.done ? "bg-gray-50 border-gray-100 text-gray-400 line-through" : "bg-white border-gray-100 text-gray-800 hover:border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-xs font-semibold">
                    <CheckCircle2 className={`w-4.5 h-4.5 shrink-0 ${task.done ? "text-emerald-500" : "text-gray-300"}`} />
                    <span>{task.title}</span>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={addTask} className="flex gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="New task..."
                className="flex-1 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:bg-white focus:border-blue-600 transition-all"
              />
              <button type="submit" className="px-3 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer">
                +
              </button>
            </form>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-gray-900 text-sm tracking-wide uppercase">{t.quickActions}</h3>
            <Link 
              href={`/${lang}/tutors`}
              className="w-full flex items-center justify-between p-3 bg-blue-50/55 hover:bg-blue-50 text-blue-800 rounded-xl text-xs font-bold border border-blue-100/50"
            >
              <span className="flex items-center gap-2">
                <BookMarked className="w-4 h-4" />
                {t.findTutor}
              </span>
              <ChevronRight className="w-4 h-4 text-blue-500" />
            </Link>
          </div>
        </div>

      </div>

      {/* Test Taker Modal */}
      {activeTest && (
        <div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-gray-100 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-fade-in-up">
            <div className="bg-gray-900 text-white p-4 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-bold text-sm">{activeTest.title}</h3>
                <p className="text-3xs text-gray-400">{activeTest.questionsCount} Multiple Choice Questions</p>
              </div>
              <button 
                onClick={() => {
                  setActiveTest(null);
                  setTestScoreResult(null);
                }}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-gray-50">
              {!testScoreResult ? (
                activeTest.questions.map((q: any, qIdx: number) => (
                  <div key={qIdx} className="space-y-2 bg-white p-4 rounded-xl border border-gray-150 shadow-xs">
                    <h4 className="font-bold text-xs text-gray-800">{qIdx + 1}. {q.q}</h4>
                    <div className="grid grid-cols-1 gap-2">
                      {q.a.map((option: string, oIdx: number) => (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => handleAnswerSelect(qIdx, oIdx)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition-all cursor-pointer font-medium ${
                            selectedAnswers[qIdx] === oIdx
                              ? "bg-blue-50 border-blue-400 text-blue-800 font-bold"
                              : "bg-gray-50 border-gray-100 hover:bg-gray-100 text-gray-700"
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto text-blue-600 text-2xl font-bold">
                    {testScoreResult.score}%
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-950 text-base">{lang === "az" ? "Test Tamamlandı!" : "Evaluation Completed!"}</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      You answered {testScoreResult.correct} out of {testScoreResult.total} questions correctly.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-gray-100 flex justify-end gap-2 shrink-0">
              {!testScoreResult ? (
                <button
                  onClick={handleSubmitTest}
                  disabled={submittingTest || Object.keys(selectedAnswers).length < activeTest.questions.length}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {submittingTest ? "Submitting..." : "Submit Answers"}
                </button>
              ) : (
                <button
                  onClick={() => {
                    setActiveTest(null);
                    setTestScoreResult(null);
                  }}
                  className="px-5 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tutor Chat Drawer Modal */}
      {activeChatTutor && (
        <div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl border border-gray-100 shadow-2xl flex flex-col h-[480px] overflow-hidden animate-fade-in-up">
            <div className="bg-gray-900 text-white p-4 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  {activeChatTutor.name.split(" ").map((n: string) => n[0]).join("")}
                </div>
                <div>
                  <h3 className="font-bold text-sm">{activeChatTutor.name}</h3>
                  <p className="text-3xs text-blue-400">Class Instructor</p>
                </div>
              </div>
              <button onClick={() => setActiveChatTutor(null)} className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}>
                  <div className={`p-3 rounded-2xl max-w-[80%] text-sm ${msg.sender === "user" ? "bg-blue-600 text-white rounded-tr-none" : "bg-white border border-gray-200 text-gray-850 rounded-tl-none"}`}>
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            <form onSubmit={sendMessage} className="p-3 bg-white border-t border-gray-100 flex gap-2">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-blue-600 transition-all"
              />
              <button type="submit" className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center cursor-pointer shrink-0">
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
