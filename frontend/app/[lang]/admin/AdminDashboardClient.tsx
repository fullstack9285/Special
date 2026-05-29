"use client";

import { useState } from "react";
import { 
  ShieldCheck, Users, GraduationCap, DollarSign, BookOpen, Check, X,
  AlertCircle, Activity, Award, BarChart3, Clock, Sparkles
} from "lucide-react";

interface AdminDashboardClientProps {
  lang: string;
  dictionary: any;
}

export default function AdminDashboardClient({ lang, dictionary }: AdminDashboardClientProps) {
  const t = dictionary.dashboard.admin;

  // Tutor Verifications State
  const [verifications, setVerifications] = useState([
    { id: 1, name: "Samir Aliyev", subject: "Chemistry", degree: "MSc in Organic Chemistry", experience: 6, status: "pending" },
    { id: 2, name: "Nermin Rzayeva", subject: "English Literature", degree: "IELTS 8.5, CELTA Certified", experience: 4, status: "pending" },
  ]);

  // System Logs
  const activityLogs = [
    { id: 1, text: lang === "az" ? "Şagird Farid M. Riyaziyyat dərsi sifariş etdi (Aysel M.)" : "Student Farid M. booked Mathematics class (Aysel M.)", time: "5 mins ago" },
    { id: 2, text: lang === "az" ? "Tutor Rashad A. həftəlik dərs cədvəlini yenilədi" : "Tutor Rashad A. updated weekly availability slots", time: "12 mins ago" },
    { id: 3, text: lang === "az" ? "Yeni şagird Elnur H. platformada qeydiyyatdan keçdi" : "New student Elnur H. registered on the platform", time: "30 mins ago" },
    { id: 4, text: lang === "az" ? "Sistem tərəfindən 120 AZN ödəniş uğurla köçürüldü" : "Payout of 120 AZN successfully processed by system", time: "1 hour ago" },
  ];

  const handleApprove = (id: number, status: "approved" | "rejected") => {
    setVerifications(verifications.map(v => 
      v.id === id ? { ...v, status } : v
    ));

    setTimeout(() => {
      setVerifications(prev => prev.filter(v => v.id !== id));
    }, 1500);
  };

  return (
    <div className="container-page py-8 space-y-8 animate-fade-in">
      {/* Welcome Header (Polished Light Theme) */}
      <div className="bg-gradient-to-r from-blue-50/50 via-indigo-50/25 to-white text-gray-850 rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-xs border border-blue-100/50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_120%,rgba(37,99,235,0.04),transparent_60%)]" />
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              Sistem Admin Paneli
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
              {t.welcome}
            </h1>
            <p className="text-gray-500 text-xs md:text-sm max-w-lg leading-relaxed font-semibold">
              {lang === "az" 
                ? "Platforma istifadəçilərini idarə edin, repetitor sertifikatlarını təsdiqləyin və platforma fəaliyyətini izləyin." 
                : "Manage platform users, verify tutor applications, and monitor general platform activity logs."}
            </p>
          </div>
          
          <div className="flex items-center gap-4 bg-white border border-gray-150 rounded-2xl p-4 shadow-xs w-full md:w-auto shrink-0">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-base shadow-2xs">
              AD
            </div>
            <div className="text-left">
              <div className="font-bold text-sm text-gray-900">Admin User</div>
              <div className="text-2xs text-gray-400 font-semibold mt-0.5">admin@learnova.com</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: t.stats.users, value: "1,240", color: "text-blue-600 bg-blue-50 border-blue-100" },
          { icon: GraduationCap, label: t.stats.tutors, value: "94", color: "text-purple-600 bg-purple-50 border-purple-100" },
          { icon: DollarSign, label: t.stats.revenue, value: "3,420 AZN", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
          { icon: BookOpen, label: t.stats.sessions, value: "852 dərslər", color: "text-amber-600 bg-amber-50 border-amber-100" },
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

      {/* Admin Operations Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Tutor Applications (Left 2 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-600" />
              {t.verifications}
            </h2>

            {verifications.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-gray-200 rounded-2xl">
                <AlertCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">{t.noVerifications}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {verifications.map(req => (
                  <div key={req.id} className="p-4 bg-gray-50/50 rounded-xl border border-gray-100 flex flex-col md:flex-row justify-between gap-4 transition-all">
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm">{req.name}</h3>
                      <p className="text-xs text-gray-600 mt-1">{req.degree} • {req.experience} {lang === "az" ? "il təcrübə" : "years experience"}</p>
                      <p className="text-2xs font-semibold text-blue-600 mt-1 bg-blue-50/50 border border-blue-100 inline-block px-2 py-0.5 rounded">
                        Specializes in {req.subject}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                      {req.status === "pending" ? (
                        <>
                          <button 
                            onClick={() => handleApprove(req.id, "approved")}
                            className="h-9 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                          >
                            <Check className="w-4 h-4" />
                            {t.approve}
                          </button>
                          <button 
                            onClick={() => handleApprove(req.id, "rejected")}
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
                          {req.status === "approved" ? "APPROVED" : "REJECTED"}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Growth graph (SVG) */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              {t.performance}
            </h2>
            
            <div className="relative pt-4">
              <svg viewBox="0 0 500 200" className="w-full h-44 overflow-visible">
                {/* Y-Grid */}
                <line x1="0" y1="160" x2="500" y2="160" stroke="#F3F4F6" strokeWidth="1" />
                <line x1="0" y1="110" x2="500" y2="110" stroke="#F3F4F6" strokeWidth="1" />
                <line x1="0" y1="60" x2="500" y2="60" stroke="#F3F4F6" strokeWidth="1" />

                {/* Bars */}
                {[
                  { x: 30, h: 40, label: "Jan" },
                  { x: 110, h: 65, label: "Feb" },
                  { x: 190, h: 90, label: "Mar" },
                  { x: 270, h: 110, label: "Apr" },
                  { x: 350, h: 125, label: "May" },
                  { x: 430, h: 145, label: "Jun" },
                ].map((bar, i) => (
                  <g key={i}>
                    <rect 
                      x={bar.x} 
                      y={160 - bar.h} 
                      width="35" 
                      height={bar.h} 
                      rx="6" 
                      fill="#2563EB" 
                      className="opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
                    />
                    <text x={bar.x + 17.5} y="180" textAnchor="middle" fill="#9CA3AF" fontSize="10" className="font-semibold">
                      {bar.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* System Activity (Right 1 Column) */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-sm tracking-wide uppercase flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-blue-600 animate-pulse" />
              {t.activityLog}
            </h3>

            <div className="space-y-4">
              {activityLogs.map(log => (
                <div key={log.id} className="text-xs border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                  <p className="text-gray-850 font-medium leading-relaxed">{log.text}</p>
                  <span className="text-3xs text-gray-400 mt-1 block flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {log.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
