"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";

export interface ClassData {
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

interface ClassCardProps {
  classData: ClassData;
  lang: string;
  role: "teacher" | "student";
  dictionary: any;
}

export default function ClassCard({ classData, lang, role, dictionary }: ClassCardProps) {
  const href =
    role === "teacher"
      ? `/${lang}/teacher/classes/${classData.id}`
      : `/${lang}/student/classes/${classData.id}`;

  const formattedDate = new Date(classData.createdAt).toLocaleDateString(lang, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <Link
      href={href}
      className="block rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md"
    >
      {/* Category badge */}
      <div className="mb-3 flex items-center gap-1.5">
        <BookOpen className="h-4 w-4 text-indigo-500" />
        <span className="text-xs font-medium text-indigo-600">
          {classData.category}
        </span>
      </div>

      {/* Title */}
      <h3 className="text-base font-semibold text-gray-900 truncate">
        {classData.title}
      </h3>

      {/* Description — truncated to 2 lines */}
      <p className="mt-1 text-sm text-gray-500 line-clamp-2">
        {classData.description}
      </p>

      {/* Role-specific footer */}
      <div className="mt-4 text-xs text-gray-400">
        {role === "teacher" ? (
          <span>{formattedDate}</span>
        ) : (
          <span>{classData.teacher?.fullName}</span>
        )}
      </div>
    </Link>
  );
}
