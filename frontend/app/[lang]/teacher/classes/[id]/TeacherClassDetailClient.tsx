"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Video, Loader2, AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { classesApi } from "@/lib/api";
import StudentRoster from "@/components/features/StudentRoster";
import MaterialList from "@/components/features/MaterialList";

interface ClassData {
  id: string;
  teacherId: string;
  title: string;
  description: string;
  category: string;
  price: number;
  createdAt: string;
}

interface TeacherClassDetailClientProps {
  lang: string;
  classId: string;
  dictionary: any;
}

export default function TeacherClassDetailClient({ lang, classId, dictionary }: TeacherClassDetailClientProps) {
  const router = useRouter();
  const t = dictionary.lms;

  const [classData, setClassData] = useState<ClassData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchClass();
  }, [classId]);

  async function fetchClass() {
    setLoading(true);
    setError(false);
    setNotFound(false);
    try {
      const res = await classesApi.getById(classId);
      setClassData(res.data);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        setError(true);
      }
    } finally {
      setLoading(false);
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="container-page py-8 animate-fade-in">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      </div>
    );
  }

  // 404 state
  if (notFound) {
    return (
      <div className="container-page py-8 animate-fade-in">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <AlertCircle className="w-12 h-12 text-gray-300 mb-4" />
          <p className="text-sm text-gray-600 mb-4">{t.classNotFound || "Class not found"}</p>
          <a
            href={`/${lang}/teacher`}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.backToDashboard || "Back to dashboard"}
          </a>
        </div>
      </div>
    );
  }

  // Error state with retry
  if (error) {
    return (
      <div className="container-page py-8 animate-fade-in">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
          <p className="text-sm text-gray-600 mb-4">{t.errorRetry}</p>
          <button
            onClick={fetchClass}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            {t.retry}
          </button>
        </div>
      </div>
    );
  }

  if (!classData) return null;

  return (
    <div className="container-page py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="space-y-1">
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
            {classData.title}
          </h1>
          {classData.description && (
            <p className="text-sm text-gray-500 max-w-xl">{classData.description}</p>
          )}
          {classData.category && (
            <span className="inline-block mt-2 rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-medium text-indigo-700">
              {classData.category}
            </span>
          )}
        </div>

        <button
          onClick={() => router.push(`/${lang}/live/${classId}`)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs shrink-0"
        >
          <Video className="w-4 h-4" />
          {t.startLiveLesson || "Start Live Lesson"}
        </button>
      </div>

      {/* Student Roster Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">{t.students || "Students"}</h2>
        <StudentRoster classId={classId} lang={lang} dictionary={dictionary} />
      </section>

      {/* Materials Section */}
      <section className="space-y-4">
        <MaterialList classId={classId} canUpload={true} lang={lang} dictionary={dictionary} />
      </section>
    </div>
  );
}
