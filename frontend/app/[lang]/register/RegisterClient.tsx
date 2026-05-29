"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, KeyRound, Mail, ShieldAlert, ArrowRight, User, CheckCircle, GraduationCap } from "lucide-react";

import { authApi } from "../../../lib/api";

interface RegisterClientProps {
  lang: string;
  dictionary: any;
}

export default function RegisterClient({ lang, dictionary }: RegisterClientProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("student"); // student, teacher
  const [subject, setSubject] = useState("Mathematics");
  const [experience, setExperience] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const t = dictionary.auth;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password || !confirmPassword) {
      setError(lang === "az" ? "Zəhmət olmasa bütün sahələri doldurun" : lang === "ru" ? "Пожалуйста, заполните все поля" : "Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      setError(lang === "az" ? "Şifrələr eyni deyil" : lang === "ru" ? "Пароли не совпадают" : "Passwords do not match");
      return;
    }
    
    setError("");
    setLoading(true);

    try {
      // Attempt live registration with backend
      const response = await authApi.register({ 
        name: fullName, 
        email, 
        password, 
        role, 
        subject: role === "teacher" ? subject : undefined,
        experience: role === "teacher" ? Number(experience) : undefined
      });
      const { token, user } = response.data;
      if (token) {
        localStorage.setItem("token", token);
        if (user) {
          localStorage.setItem("user", JSON.stringify(user));
        }
      }
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        router.push(`/${lang}/${role}`);
      }, 800);
    } catch (apiError: any) {
      console.warn("Backend API registration failed, falling back to mock registration for demo:", apiError.message);
      
      // Fallback
      setTimeout(() => {
        localStorage.setItem("token", "mock-demo-token");
        localStorage.setItem("user", JSON.stringify({ name: fullName, email, role }));
        setLoading(false);
        setSuccess(true);
        setTimeout(() => {
          router.push(`/${lang}/${role}`);
        }, 800);
      }, 1000);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-stretch bg-gray-50/50">
      {/* Left Column: Register Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-12 md:px-12 lg:px-16 bg-white border-r border-gray-100 animate-fade-in">
        <div className="max-w-md w-full mx-auto space-y-6">
          {/* Logo / Header */}
          <div className="text-center lg:text-left">
            <Link href={`/${lang}`} className="inline-flex items-center gap-2 text-2xl font-bold tracking-tight text-gray-900 mb-2">
              <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-base">L</span>
              Learnova
            </Link>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight mt-4">
              {t.registerTitle}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {t.registerSubtitle}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-sm flex items-center gap-2 animate-fade-in">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 bg-green-50 border border-green-100 rounded-lg text-green-600 text-sm flex items-center gap-2 animate-fade-in">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>
                  {lang === "az" 
                    ? "Qeydiyyat uğurludur! Dashboarda yönləndirilirsiniz..." 
                    : lang === "ru" 
                      ? "Регистрация успешна! Перенаправление..." 
                      : "Registration successful! Redirecting..."}
                </span>
              </div>
            )}

            {/* Role switcher tab */}
            <div className="flex bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  role === "student"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {t.roleStudent}
              </button>
              <button
                type="button"
                onClick={() => setRole("teacher")}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  role === "teacher"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {t.roleTeacher}
              </button>
            </div>

            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                {t.fullNameLabel}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="block w-full pl-10 pr-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all outline-none"
                  disabled={loading || success}
                />
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                {t.emailLabel}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="block w-full pl-10 pr-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all outline-none"
                  disabled={loading || success}
                />
              </div>
            </div>

            {/* Tutor Fields if teacher selected */}
            {role === "teacher" && (
              <div className="grid grid-cols-2 gap-3 animate-fade-in">
                <div>
                  <label htmlFor="subject" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    {t.subjectLabel}
                  </label>
                  <select
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 text-sm focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all outline-none"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="English">English</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Programming">Programming</option>
                    <option value="History">History</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="experience" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    {t.experienceLabel}
                  </label>
                  <input
                    id="experience"
                    type="number"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="3"
                    className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 text-sm focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all outline-none"
                  />
                </div>
              </div>
            )}

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                {t.passwordLabel}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="block w-full pl-10 pr-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all outline-none"
                  disabled={loading || success}
                />
              </div>
            </div>

            {/* Confirm Password Field */}
            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                {t.confirmPasswordLabel}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="block w-full pl-10 pr-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all outline-none"
                  disabled={loading || success}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 h-11 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-blue-600/10 cursor-pointer disabled:opacity-50 mt-4"
              disabled={loading || success}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {t.signUpButton}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer Text */}
          <div className="text-center text-sm text-gray-500 pt-1">
            {t.hasAccount}{" "}
            <Link href={`/${lang}/login`} className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
              {t.signInButton}
            </Link>
          </div>
        </div>
      </div>

      {/* Right Column: Graphic Panel (Option B: Light Theme) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-50/70 border-l border-gray-100 relative items-center justify-center p-12 overflow-hidden">
        {/* Subtle decorative accent */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(37,99,235,0.06),transparent_60%)]" />
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle, #000000 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        <div className="max-w-md w-full relative space-y-12">
          {/* Info Card */}
          <div className="bg-white border border-gray-100 shadow-xl rounded-2xl p-8 space-y-6 animate-fade-in-up">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shadow-xs">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="text-xs font-black tracking-widest text-blue-600 uppercase">
                {lang === "az" ? "Hədəflərinizə Çatın" : lang === "ru" ? "Достигайте целей" : "Reach Your Goals"}
              </div>
            </div>
            
            <blockquote className="text-base font-semibold text-gray-700 leading-relaxed">
              {lang === "az" 
                ? "“Learnova ilə təhsil daha əlçatan və səmərəlidir. Dərslərimdəki irəliləyişi və müəllimimin dəstəyini hər addımda hiss edirəm.”" 
                : lang === "ru"
                  ? "«С Learnova обучение стало более доступным и эффективным. Я чувствую прогресс в учебе и поддержку преподавателя на каждом шагу». "
                  : "“With Learnova, education is more accessible and effective. I feel progress in my studies and the support of my tutor at every step.”"}
            </blockquote>

            <div className="border-t border-gray-100 pt-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-600/10 text-blue-700 flex items-center justify-center font-black text-xs shadow-2xs">
                FM
              </div>
              <div>
                <div className="font-extrabold text-sm text-gray-900">Farid Mammadov</div>
                <div className="text-2xs text-gray-400 font-bold">Learnova Student</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
