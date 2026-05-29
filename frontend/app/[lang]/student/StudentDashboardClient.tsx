"use client";

import { useState, useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import ClassCard, { ClassData } from "@/components/features/ClassCard";
import { classesApi } from "@/lib/api";

interface StudentDashboardClientProps {
  lang: string;
  dictionary: any;
}

export default function StudentDashboardClient({ lang, dictionary }: StudentDashboardClientProps) {
  const t = dictionary.lms;

  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClasses = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await classesApi.getAll();
      setClasses(response.data || []);
    } catch (err) {
      setError(t.errorRetry);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Page heading */}
      <h1 className="text-2xl font-bold text-gray-900">
        {t.studentDashboard}
      </h1>

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="text-sm text-gray-600">{error}</p>
          <button
            onClick={fetchClasses}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" />
            {t.retry}
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && classes.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <p className="text-sm text-gray-500">{t.noClasses}</p>
        </div>
      )}

      {/* Classes grid */}
      {!loading && !error && classes.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((classData) => (
            <ClassCard
              key={classData.id}
              classData={classData}
              lang={lang}
              role="student"
              dictionary={dictionary}
            />
          ))}
        </div>
      )}
    </div>
  );
}
