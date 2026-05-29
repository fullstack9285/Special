"use client";

import { useState, useEffect } from "react";
import { 
  Users, Calendar, TrendingUp, Star, DollarSign, Clock, Check, X,
  CheckCircle, Plus, BookOpen, AlertCircle, FileText, ChevronRight,
  Sparkles, Brain, Upload, Trash2, PlusCircle, RefreshCw
} from "lucide-react";
import { authApi, classesApi, aiApi } from "../../../lib/api";

interface TeacherDashboardClientProps {
  lang: string;
  dictionary: any;
}

export default function TeacherDashboardClient({ lang, dictionary }: TeacherDashboardClientProps) {
  const t = dictionary.dashboard.teacher;

  // App States
  const [user, setUser] = useState<any>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [classStudents, setClassStudents] = useState<any[]>([]);
  const [classMaterials, setClassMaterials] = useState<any[]>([]);
  const [apiMode, setApiMode] = useState<"live" | "mock">("mock");

  // Class creation state
  const [showCreateClass, setShowCreateClass] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newClassCode, setNewClassCode] = useState("");
  const [newClassDesc, setNewClassDesc] = useState("");
  const [creatingClass, setCreatingClass] = useState(false);

  // Student list add state
  const [newStudentEmail, setNewStudentEmail] = useState("");
  const [addingStudent, setAddingStudent] = useState(false);

  // AI test generator state
  const [aiTopic, setAiTopic] = useState("");
  const [aiQuestionsCount, setAiQuestionsCount] = useState(5);
  const [generatingTest, setGeneratingTest] = useState(false);
  const [generatedTestResult, setGeneratedTestResult] = useState<any>(null);
  const [approvingTest, setApprovingTest] = useState(false);

  // Booking Requests State (marketplace bookings)
  const [requests, setRequests] = useState([
    { id: 1, student: "Ali Hasanov", subject: "Mathematics", date: "Tomorrow", time: "16:00 - 17:00", rate: 35, status: "pending" },
    { id: 2, student: "Leyla Mammadova", subject: "Algebra", date: "June 2, 2026", time: "11:00 - 12:00", rate: 35, status: "pending" },
  ]);

  // Initial Load
  useEffect(() => {
    // 1. Get user profile
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        authApi.me()
          .then((res) => {
            setUser(res.data);
            setApiMode("live");
          })
          .catch(() => {
            setUser({ name: "Aysel Mammadova", email: "aysel@learnova.com", role: "teacher" });
          });
      }
    }

    // 2. Fetch classes
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await classesApi.getAll();
      setClasses(response.data || []);
      setApiMode("live");
    } catch (err) {
      console.warn("Backend down. Loading mock classes for Teacher view.");
      setApiMode("mock");
      setClasses([
        { id: "c-1", name: "Mathematics 101", code: "MATH101", studentsCount: 12, description: "Foundations of algebra and analysis." },
        { id: "c-2", name: "Advanced Calculus II", code: "MATH301", studentsCount: 8, description: "Multivariable integration and vector fields." },
      ]);
    }
  };

  // When selected class changes, load its details (Students and Materials)
  useEffect(() => {
    if (selectedClass) {
      fetchClassDetails(selectedClass.id);
    }
  }, [selectedClass]);

  const fetchClassDetails = async (classId: string) => {
    try {
      const studentsRes = await classesApi.getStudents(classId);
      setClassStudents(studentsRes.data || []);
      
      const materialsRes = await classesApi.getMaterials(classId);
      setClassMaterials(materialsRes.data || []);
    } catch (err) {
      // Fallback mocks
      setClassStudents([
        { id: "s-1", name: "Farid Mammadov", email: "farid@gmail.com", joinedDate: "2026-05-10" },
        { id: "s-2", name: "Ayan Aliyeva", email: "ayan@gmail.com", joinedDate: "2026-05-12" },
        { id: "s-3", name: "Turgut Huseynov", email: "turgut@gmail.com", joinedDate: "2026-05-14" },
      ]);

      setClassMaterials([
        { id: "m-1", name: "Syllabus_Math101.pdf", type: "pdf", size: "1.2 MB", date: "2026-05-15" },
        { id: "m-2", name: "Lecture_Note_Derivative.pdf", type: "pdf", size: "3.2 MB", date: "2026-05-20" },
      ]);
    }
  };

  // Create Virtual Class
  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim() || !newClassCode.trim()) return;

    setCreatingClass(true);
    try {
      await classesApi.create({
        name: newClassName,
        code: newClassCode,
        description: newClassDesc
      });
      fetchClasses();
      setShowCreateClass(false);
      setNewClassName("");
      setNewClassCode("");
      setNewClassDesc("");
    } catch (err) {
      console.warn("Backend down. Simulating class creation.");
      const mockClass = {
        id: `c-${Date.now()}`,
        name: newClassName,
        code: newClassCode,
        studentsCount: 0,
        description: newClassDesc
      };
      setClasses(prev => [...prev, mockClass]);
      setShowCreateClass(false);
      setNewClassName("");
      setNewClassCode("");
      setNewClassDesc("");
    } finally {
      setCreatingClass(false);
    }
  };

  // Add student to class
  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentEmail.trim() || !selectedClass) return;

    setAddingStudent(true);
    try {
      await classesApi.addStudent(selectedClass.id, newStudentEmail);
      fetchClassDetails(selectedClass.id);
      setNewStudentEmail("");
    } catch (err) {
      console.warn("Backend down. Simulating student invitation.");
      const mockStudent = {
        id: `s-${Date.now()}`,
        name: newStudentEmail.split("@")[0],
        email: newStudentEmail,
        joinedDate: new Date().toISOString().split("T")[0]
      };
      setClassStudents(prev => [...prev, mockStudent]);
      setNewStudentEmail("");
    } finally {
      setAddingStudent(false);
    }
  };

  // Remove student from class
  const handleRemoveStudent = async (studentId: string) => {
    if (!selectedClass) return;
    try {
      await classesApi.removeStudent(selectedClass.id, studentId);
      fetchClassDetails(selectedClass.id);
    } catch (err) {
      console.warn("Backend down. Simulating student removal.");
      setClassStudents(prev => prev.filter(s => s.id !== studentId));
    }
  };

  // Upload Material
  const handleUploadMaterial = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !selectedClass) return;
    const file = e.target.files[0];
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      await classesApi.uploadMaterial(selectedClass.id, formData);
      fetchClassDetails(selectedClass.id);
    } catch (err) {
      // Simulation fallback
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

  // Generate AI MCQ Test
  const handleGenerateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim() || !selectedClass) return;

    setGeneratingTest(true);
    setGeneratedTestResult(null);

    try {
      const res = await aiApi.generateTest({
        classId: selectedClass.id,
        topic: aiTopic,
        questionsCount: aiQuestionsCount
      });
      setGeneratedTestResult(res.data);
    } catch (err) {
      // Mock generated test questions
      setTimeout(() => {
        setGeneratedTestResult({
          id: `t-${Date.now()}`,
          title: `${aiTopic} Assessment`,
          questions: [
            { question: "What is primary concept of " + aiTopic + "?", answers: ["Option A", "Option B", "Option C", "Option D"], correct: 0 },
            { question: "Which equation represents " + aiTopic + "?", answers: ["E=mc2", "PV=nRT", "y=mx+b", "None of above"], correct: 2 },
          ]
        });
        setGeneratingTest(false);
      }, 1500);
    } finally {
      setGeneratingTest(false);
    }
  };

  // Approve AI generated test
  const handleApproveTest = async () => {
    if (!generatedTestResult) return;
    setApprovingTest(true);

    try {
      await aiApi.approveTest(generatedTestResult.id, JSON.stringify(generatedTestResult.questions));
      alert(lang === "az" ? "Test uğurla təsdiqləndi və sinfə əlavə olundu!" : "Test approved and added to class successfully!");
      setGeneratedTestResult(null);
      setAiTopic("");
    } catch (err) {
      console.warn("Backend API test approval error, simulating success.");
      alert(lang === "az" ? "Test təsdiqləndi (Simulyasiya)!" : "Test approved (Simulated)!");
      setGeneratedTestResult(null);
      setAiTopic("");
    } finally {
      setApprovingTest(false);
    }
  };

  const handleBookingAction = (id: number, status: "approved" | "rejected") => {
    setRequests(requests.map(req => 
      req.id === id ? { ...req, status } : req
    ));
    setTimeout(() => {
      setRequests(prev => prev.filter(req => req.id !== id));
    }, 1500);
  };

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
        <button onClick={fetchClasses} className="p-1.5 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-gray-600 transition-all cursor-pointer">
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
              Learnova Workspace
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
              {t.welcome}, <span className="text-blue-650">{user?.name || "Aysel Mammadova"}</span>!
            </h1>
            <p className="text-gray-500 text-xs md:text-sm max-w-lg leading-relaxed font-semibold">
              {lang === "az" 
                ? "Virtual dərslər yarat, AI ilə testlər və imtahan sualları generasiya elə." 
                : "Create virtual classrooms, invite students, and auto-generate AI assessments."}
            </p>
          </div>
          
          <div className="flex items-center gap-4 bg-white border border-gray-150 rounded-2xl p-4 shadow-xs w-full md:w-auto">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-base shadow-2xs">
              AM
            </div>
            <div className="text-left">
              <div className="font-bold text-sm text-gray-900">{user?.name || "Aysel Mammadova"}</div>
              <div className="text-2xs text-gray-400 font-semibold mt-0.5">{user?.email || "aysel@learnova.com"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: DollarSign, label: t.stats.earnings, value: "840 AZN", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
          { icon: Clock, label: t.stats.hours, value: `${classes.length * 12} dərslər`, color: "text-blue-600 bg-blue-50 border-blue-100" },
          { icon: Star, label: t.stats.rating, value: "4.8 ★", color: "text-amber-600 bg-amber-50 border-amber-100" },
          { icon: Users, label: t.stats.students, value: "12 tələbə", color: "text-purple-600 bg-purple-50 border-purple-100" },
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

      {/* Layout panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Class management and details (Left 2 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Virtual Classrooms Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                {lang === "az" ? "Virtual Dərslərim" : "My Classes"}
              </h2>
              <button
                onClick={() => setShowCreateClass(!showCreateClass)}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all shadow-xs"
              >
                <Plus className="w-4 h-4" />
                {lang === "az" ? "Yeni Sinif" : "New Class"}
              </button>
            </div>

            {/* Create Class Drawer/Form */}
            {showCreateClass && (
              <form onSubmit={handleCreateClass} className="p-4 bg-gray-50 border border-gray-150 rounded-xl space-y-3 animate-fade-in">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Sinif Adı (Class Name)</label>
                    <input
                      type="text"
                      required
                      value={newClassName}
                      onChange={(e) => setNewClassName(e.target.value)}
                      placeholder="e.g. Mathematics 101"
                      className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-600 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Kod (Code)</label>
                    <input
                      type="text"
                      required
                      value={newClassCode}
                      onChange={(e) => setNewClassCode(e.target.value)}
                      placeholder="e.g. MATH101"
                      className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-600 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Açıqlama (Description)</label>
                  <textarea
                    rows={2}
                    value={newClassDesc}
                    onChange={(e) => setNewClassDesc(e.target.value)}
                    placeholder="Short description of classroom syllabus..."
                    className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-600 transition-all"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button type="button" onClick={() => setShowCreateClass(false)} className="px-3.5 py-1.5 bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold">Cancel</button>
                  <button type="submit" disabled={creatingClass} className="px-3.5 py-1.5 bg-gray-900 text-white rounded-xl text-xs font-semibold flex items-center gap-1">
                    {creatingClass && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    Create
                  </button>
                </div>
              </form>
            )}

            {/* Classes grid selector */}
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
                  </div>
                  <h3 className="font-bold text-sm text-gray-800">{cls.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">{cls.description || "No description provided."}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Classroom detailed cockpit - loads when selected */}
          {selectedClass && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-6 space-y-6 animate-fade-in">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <div>
                  <h2 className="text-base font-bold text-gray-900">{selectedClass.name} Classroom Cockpit</h2>
                  <p className="text-2xs text-gray-400 mt-0.5">Control students, materials, and generate AI tests.</p>
                </div>
                <button onClick={() => setSelectedClass(null)} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Cockpit sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Section A: Student Roster & materials */}
                <div className="space-y-6">
                  {/* Students Roster */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex justify-between items-center">
                      <span>Students Registry</span>
                      <span className="text-blue-600 font-semibold">{classStudents.length} enrolled</span>
                    </h3>

                    {/* Add Student email form */}
                    <form onSubmit={handleAddStudent} className="flex gap-2">
                      <input
                        type="email"
                        required
                        value={newStudentEmail}
                        onChange={(e) => setNewStudentEmail(e.target.value)}
                        placeholder="Add student email..."
                        className="flex-1 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:bg-white focus:border-blue-600 transition-all"
                      />
                      <button type="submit" disabled={addingStudent} className="px-3 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-semibold">
                        +
                      </button>
                    </form>

                    {/* List */}
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                      {classStudents.map(student => (
                        <div key={student.id} className="p-2 bg-gray-50/50 rounded-lg flex items-center justify-between text-xs">
                          <div>
                            <span className="font-semibold text-gray-850">{student.name}</span>
                            <span className="text-3xs text-gray-400 block">{student.email}</span>
                          </div>
                          <button onClick={() => handleRemoveStudent(student.id)} className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 cursor-pointer">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Class Materials */}
                  <div className="space-y-3 pt-2">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Class materials</h3>
                      <label className="text-2xs font-bold text-blue-600 hover:underline cursor-pointer flex items-center gap-1">
                        <Upload className="w-3 h-3" /> Upload File
                        <input type="file" onChange={handleUploadMaterial} className="hidden" />
                      </label>
                    </div>

                    <div className="space-y-1.5">
                      {classMaterials.map(mat => (
                        <div key={mat.id} className="p-2 bg-gray-50/50 rounded-lg flex items-center justify-between text-xs">
                          <span className="font-medium text-gray-800 truncate max-w-[150px]">{mat.name}</span>
                          <span className="text-3xs text-gray-400 shrink-0">{mat.size}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Section B: AI Test Generator */}
                <div className="space-y-4 bg-blue-50/50 border border-blue-100/50 p-5 rounded-2xl">
                  <div>
                    <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Brain className="w-4 h-4 text-blue-600" />
                      AI Test Generator
                    </h3>
                    <p className="text-3xs text-blue-800/80 mt-1">Generate dynamic multiple-choice tests using AI for this classroom instantly.</p>
                  </div>

                  {!generatedTestResult ? (
                    <form onSubmit={handleGenerateTest} className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-blue-900 uppercase mb-1">Topic / Chapter</label>
                        <input
                          type="text"
                          required
                          value={aiTopic}
                          onChange={(e) => setAiTopic(e.target.value)}
                          placeholder="e.g. Derivative calculations, integration"
                          className="block w-full px-3 py-2 bg-white border border-blue-200 rounded-xl text-xs outline-none focus:border-blue-600 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-blue-900 uppercase mb-1">MCQs Count</label>
                        <select
                          value={aiQuestionsCount}
                          onChange={(e) => setAiQuestionsCount(Number(e.target.value))}
                          className="block w-full px-3 py-2 bg-white border border-blue-200 rounded-xl text-xs outline-none focus:border-blue-600 transition-all"
                        >
                          <option value={3}>3 Questions</option>
                          <option value={5}>5 Questions</option>
                          <option value={10}>10 Questions</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        disabled={generatingTest}
                        className="w-full flex items-center justify-center gap-1.5 h-10 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs"
                      >
                        {generatingTest ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            Generate Assessment
                          </>
                        )}
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-3 bg-white p-4 rounded-xl border border-blue-200 animate-fade-in">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-900">{generatedTestResult.title}</span>
                        <span className="text-3xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">Ready</span>
                      </div>

                      <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                        {generatedTestResult.questions.map((q: any, idx: number) => (
                          <div key={idx} className="text-3xs text-gray-600 border-b border-gray-50 pb-1.5 last:border-0 last:pb-0">
                            <span className="font-bold text-gray-800">Q: {q.question}</span>
                            <div className="pl-2 mt-0.5 text-gray-400 font-medium">Correct: {q.answers[q.correct]}</div>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2 pt-1.5 shrink-0">
                        <button
                          onClick={handleApproveTest}
                          disabled={approvingTest}
                          className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-2xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve & Publish
                        </button>
                        <button
                          onClick={() => setGeneratedTestResult(null)}
                          className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-2xs font-semibold cursor-pointer"
                        >
                          Discard
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Booking requests (marketplace) */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              {t.requests}
            </h2>
            
            {requests.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-gray-200 rounded-2xl">
                <AlertCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-400 text-xs">{t.noRequests}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {requests.map(req => (
                  <div key={req.id} className="p-4 bg-gray-50/50 rounded-xl border border-gray-100 flex flex-col md:flex-row justify-between gap-4 transition-all">
                    <div>
                      <div className="font-semibold text-gray-900 text-sm flex items-center gap-2">
                        {req.student}
                        <span className="text-2xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                          {req.subject}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1.5 flex items-center gap-4">
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {req.date}, {req.time}</span>
                        <span className="font-medium text-gray-850">{req.rate} AZN / hr</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                      {req.status === "pending" ? (
                        <>
                          <button 
                            onClick={() => handleBookingAction(req.id, "approved")}
                            className="h-9 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                          >
                            <Check className="w-4 h-4" />
                            {t.accept}
                          </button>
                          <button 
                            onClick={() => handleBookingAction(req.id, "rejected")}
                            className="h-9 px-3.5 bg-white border border-gray-200 hover:border-gray-300 text-gray-600 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                            {t.reject}
                          </button>
                        </>
                      ) : (
                        <span className={`text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 animate-fade-in ${
                          req.status === "approved" ? "text-emerald-700 bg-emerald-50" : "text-red-700 bg-red-50"
                        }`}>
                          {req.status === "approved" ? t.statusApproved : t.statusRejected}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right side widgets (Earnings & Weekly Schedule) */}
        <div className="space-y-6">
          {/* Earnings card with custom SVG Chart */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-sm tracking-wide uppercase flex justify-between items-center">
              <span>{t.earningsChart}</span>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </h3>
            
            <div className="relative pt-2">
              <svg viewBox="0 0 500 200" className="w-full h-32 overflow-visible">
                <defs>
                  <linearGradient id="chart-grad-teacher" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <line x1="0" y1="160" x2="500" y2="160" stroke="#F3F4F6" strokeWidth="1" />
                <line x1="0" y1="110" x2="500" y2="110" stroke="#F3F4F6" strokeWidth="1" />
                <line x1="0" y1="60" x2="500" y2="60" stroke="#F3F4F6" strokeWidth="1" />
                
                <path d="M 10 160 Q 100 120 180 140 T 350 70 T 490 50 L 490 160 L 10 160 Z" fill="url(#chart-grad-teacher)" />
                <path d="M 10 160 Q 100 120 180 140 T 350 70 T 490 50" fill="none" stroke="#2563EB" strokeWidth="3" />
              </svg>
              <div className="flex justify-between text-3xs font-semibold text-gray-400 mt-2">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
              </div>
            </div>
          </div>

          {/* Schedule list */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-sm tracking-wide uppercase">{t.schedule}</h3>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 border-l-2 border-blue-600 bg-gray-50 rounded flex justify-between">
                <div>
                  <div className="font-semibold text-gray-900">Farid Mammadov</div>
                  <div className="text-gray-500 text-3xs mt-0.5">Calculus class</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">18:00 - 19:00</div>
                  <div className="text-gray-400 text-3xs">Today</div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
