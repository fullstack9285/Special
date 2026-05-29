"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Video, AlertCircle, RefreshCw, ArrowLeft, Loader2 } from "lucide-react";
import MaterialList from "@/components/features/MaterialList";
import { classesApi } from "@/lib/api";

interface ClassData {
  id: string;
  teacherId: string;
  title: string;
  description: string;
  category: string;
  price: number;
  createdAt: string;
  teacher?: {
    id: string;
    fullName: string;
    email: string;
  };
}

interface StudentClassDetailClientProps {
  lang: string;
  classId: string;
  dictionary: any;
}

export default function StudentClassDetailClient({
  lang,
  classId,
  dictionary,
}: StudentClassDetailClientProps) {
  const t = dictionary.lms;
  const router = useRouter();

  const [classData, setClassData] = useState<ClassData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const fetchClass = async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    setAccessDenied(false);
    try {
      const response = await classesApi.getById(classId);
      setClassData(response.data);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else if (err.response?.status === 403) {
        setAccessDenied(true);
      } else {
        setError(t.errorRetry);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClass();
  }, [classId]);

  const handleJoinLive = async () => {
    setJoinLoading(true);
    setJoinError(null);
    try {
      await classesApi.joinCheck(classId);
      router.push(`/${lang}/live/${classId}`);
    } catch (err: any) {
      if (err.response?.status === 403) {
        setJoinError(t.accessDenied);
      } else {
        setJoinError(t.errorRetry);
      }
    } finally {
      setJoinLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-500" />
      </div>
    );
  }

  // 404 state
  if (notFound) {
    return (
      <div className="container mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-lg font-medium text-gray-700">{t.classNotFound}</p>
        <a
          href={`/${lang}/student`}
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.backToClasses}
        </a>
      </div>
    );
  }

  // Access denied state
  if (accessDenied) {
    return (
      <div className="container mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="mx-auto h-10 w-10 text-red-400" />
        <p className="text-sm text-gray-600">{t.accessDenied}</p>
        <a
          href={`/${lang}/student`}
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.backToClasses}
        </a>
      </div>
    );
  }

  // Error state with retry
  if (error) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center space-y-4">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="text-sm text-gray-600">{error}</p>
          <button
            onClick={fetchClass}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            <RefreshCw className="h-4 w-4" />
            {t.retry}
          </button>
        </div>
      </div>
    );
  }

  if (!classData) return null;

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Back link */}
      <a
        href={`/${lang}/student`}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.backToClasses}
      </a>

      {/* Class header */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-3">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900">
              {classData.title}
            </h1>
            <p className="text-sm text-gray-600">{classData.description}</p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
              <span className="rounded-full bg-indigo-50 px-3 py-1 font-medium text-indigo-700">
                {classData.category}
              </span>
              {classData.teacher && (
                <span className="text-gray-600">
                  {classData.teacher.fullName}
                </span>
              )}
            </div>
          </div>

          {/* Join Live button */}
          <button
            onClick={handleJoinLive}
            disabled={joinLoading}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-50"
          >
            {joinLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Video className="h-4 w-4" />
            )}
            {t.joinLive}
          </button>
        </div>

        {/* Join error message */}
        {joinError && (
          <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-2">
            <p className="text-sm text-red-600">{joinError}</p>
          </div>
        )}
      </div>

      {/* Materials section */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <MaterialList
          classId={classId}
          canUpload={false}
          lang={lang}
          dictionary={dictionary}
        />
      </div>
    </div>
  );
}
