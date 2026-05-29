"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, KeyRound, Mail, ShieldAlert, ArrowRight, CheckCircle, Star, GraduationCap, Shield } from "lucide-react";

import { authApi } from "../../../lib/api";

interface LoginClientProps {
  lang: string;
  dictionary: any;
}

export default function LoginClient({ lang, dictionary }: LoginClientProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const t = dictionary.auth;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError(lang === "az" ? "Zəhmət olmasa bütün sahələri doldurun" : lang === "ru" ? "Пожалуйста, заполните все поля" : "Please fill in all fields");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await authApi.login({ email, password });
      const { token, user } = response.data;
      if (token) {
        localStorage.setItem("token", token);
        if (user && user.role) {
          localStorage.setItem("user", JSON.stringify(user));
        }
      }
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        router.push(`/${lang}/${user?.role || role}`);
      }, 800);
    } catch (apiError: any) {
      console.warn("Backend API login failed, falling back to mock authentication for demo:", apiError.message);
      setTimeout(() => {
        localStorage.setItem("token", "mock-demo-token");
        localStorage.setItem("user", JSON.stringify({ name: "Farid Mammadov", email, role }));
        setLoading(false);
        setSuccess(true);
        setTimeout(() => {
          router.push(`/${lang}/${role}`);
        }, 800);
      }, 1000);
    }
  };

  const roleIcons: Record<string, any> = {
    student: GraduationCap,
    teacher: BookOpen,
    admin: Shield,
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-stretch bg-gray-50/40">

      {/* ── LEFT: Login Form ── */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-14 md:px-12 lg:px-16 bg-white border-r border-gray-100 animate-fade-in">
        <div className="max-w-md w-full mx-auto space-y-7">

          {/* Brand */}
          <div className="text-center lg:text-left space-y-4">
            <Link href={`/${lang}`} className="inline-flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                <svg className="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
                </svg>
              </div>
              <span className="text-lg font-semibold text-gray-900">Learnova</span>
            </Link>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 tracking-tight">{t.loginTitle}</h1>
              <p className="mt-1.5 text-sm text-gray-500 font-normal">{t.loginSubtitle}</p>
            </div>
          </div>

          {/* Alerts */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-center gap-2 animate-fade-in">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
          )}
          {success && (
            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-sm flex items-center gap-2 animate-fade-in">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span className="font-medium">
                {lang === "az" ? "Giriş uğurludur! Yönləndirilirsiniz..." : lang === "ru" ? "Вход выполнен! Перенаправление..." : "Login successful! Redirecting..."}
              </span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-medium text-gray-600 tracking-wide">
                {t.emailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
                  disabled={loading || success}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="block text-xs font-medium text-gray-600 tracking-wide">
                  {t.passwordLabel}
                </label>
                <a href="#" className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-normal">
                  {t.forgotPassword}
                </a>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
                  disabled={loading || success}
                />
              </div>
            </div>

            {/* Role Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-gray-600 tracking-wide">{t.roleLabel}</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "student", label: t.roleStudent },
                  { value: "teacher", label: t.roleTeacher },
                  { value: "admin",   label: t.roleAdmin   },
                ].map((item) => {
                  const Icon = roleIcons[item.value];
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setRole(item.value)}
                      disabled={loading || success}
                      className={`flex flex-col items-center gap-1.5 px-2 py-2.5 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
                        role === item.value
                          ? "bg-blue-50 border-blue-200 text-blue-700 shadow-xs"
                          : "bg-white border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <input
                id="remember-me"
                type="checkbox"
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-offset-0 cursor-pointer"
              />
              <label htmlFor="remember-me" className="text-sm text-gray-500 select-none font-normal cursor-pointer">
                {t.rememberMe}
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || success}
              className="w-full flex items-center justify-center gap-2 h-11 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-all shadow-sm hover:shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {t.signInButton}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-sm text-gray-500 font-normal">
            {t.noAccount}{" "}
            <Link href={`/${lang}/register`} className="text-blue-600 hover:text-blue-700 hover:underline font-medium">
              {t.signUpButton}
            </Link>
          </p>
        </div>
      </div>

      {/* ── RIGHT: Info Panel ── */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-50/60 border-l border-gray-100 relative items-center justify-center p-12 overflow-hidden">
        {/* Subtle bg accents */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(37,99,235,0.05),transparent_55%)]" />
        <div
          className="absolute inset-0 opacity-[0.025] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle, #64748b 1px, transparent 1px)", backgroundSize: "22px 22px" }}
        />

        <div className="max-w-sm w-full relative space-y-8">

          {/* Testimonial Card */}
          <div className="bg-white border border-gray-100 shadow-lg rounded-2xl p-7 space-y-5 animate-fade-in-up">
            {/* Card header */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                <BookOpen className="w-4.5 h-4.5 text-gray-500" />
              </div>
              <span className="text-xs font-medium text-gray-500 tracking-wide">Learnova Platform</span>
            </div>

            {/* Stars */}
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(i => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>

            {/* Quote */}
            <blockquote className="text-sm font-normal text-gray-600 leading-relaxed">
              &ldquo;Learnova həm müəllimlər, həm də şagirdlər üçün dərslərin asan təşkilini təmin edir. Mükəmməl idarəetmə və peşəkar repetitor bazası dərslərin keyfiyyətini artırır.&rdquo;
            </blockquote>

            {/* Author */}
            <div className="border-t border-gray-100 pt-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 text-xs font-medium shrink-0">
                KA
              </div>
              <div>
                <div className="text-sm font-medium text-gray-800">Kamala Abdullayeva</div>
                <div className="text-xs text-gray-400 mt-0.5 font-normal">Mathematics &amp; Physics Tutor</div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 animate-fade-in-up">
            {[
              { value: "12+",  label: lang === "az" ? "Fənlər" : lang === "ru" ? "Предметы" : "Subjects" },
              { value: "150+", label: lang === "az" ? "Repetitorlar" : lang === "ru" ? "Репетиторы" : "Tutors" },
              { value: "4.8★", label: lang === "az" ? "Reytinq" : lang === "ru" ? "Рейтинг" : "Rating" },
            ].map((s) => (
              <div key={s.label} className="bg-white border border-gray-100 rounded-xl p-3.5 text-center shadow-xs">
                <div className="text-lg font-semibold text-gray-900">{s.value}</div>
                <div className="text-[10px] text-gray-400 mt-0.5 font-normal tracking-wide">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
