"use client";

import { useState, useEffect, FormEvent } from "react";
import { classesApi } from "@/lib/api";
import { UserMinus, UserPlus, Loader2 } from "lucide-react";

interface StudentEnrollment {
  enrollmentId: string;
  studentId: string;
  fullName: string;
  email: string;
  paymentStatus: "Paid" | "Unpaid";
  enrolledAt: string;
}

interface StudentRosterProps {
  classId: string;
  lang: string;
  dictionary: any;
}

export default function StudentRoster({ classId, lang, dictionary }: StudentRosterProps) {
  const [students, setStudents] = useState<StudentEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [addError, setAddError] = useState("");
  const [adding, setAdding] = useState(false);

  const t = dictionary.lms;

  useEffect(() => {
    fetchStudents();
  }, [classId]);

  async function fetchStudents() {
    setLoading(true);
    try {
      const res = await classesApi.getStudents(classId);
      setStudents(res.data);
    } catch {
      // silently handle — empty state shown
    } finally {
      setLoading(false);
    }
  }

  async function handleAddStudent(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    setAddError("");
    setAdding(true);

    try {
      const res = await classesApi.addStudent(classId, email.trim());
      setStudents((prev) => [...prev, res.data]);
      setEmail("");
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to add student";
      setAddError(message);
    } finally {
      setAdding(false);
    }
  }

  async function handleRemoveStudent(studentId: string) {
    try {
      await classesApi.removeStudent(classId, studentId);
      setStudents((prev) => prev.filter((s) => s.studentId !== studentId));
    } catch {
      // silent removal failure — student stays in list
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Add Student Form */}
      <form onSubmit={handleAddStudent} className="flex items-end gap-3">
        <div className="flex-1">
          <label
            htmlFor="student-email"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            {t.studentEmail}
          </label>
          <input
            id="student-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.studentEmail}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            disabled={adding}
          />
        </div>
        <button
          type="submit"
          disabled={adding || !email.trim()}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {adding ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          {t.addStudent}
        </button>
      </form>

      {addError && (
        <p className="text-sm text-red-600" role="alert">
          {addError}
        </p>
      )}

      {/* Student List */}
      {students.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">{t.noStudents}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/60">
              <tr>
                <th className="px-4 py-3 font-medium text-gray-600">
                  {dictionary.auth?.fullNameLabel || "Name"}
                </th>
                <th className="px-4 py-3 font-medium text-gray-600">
                  {dictionary.auth?.emailLabel || "Email"}
                </th>
                <th className="px-4 py-3 font-medium text-gray-600">
                  {t.paymentStatus}
                </th>
                <th className="px-4 py-3 font-medium text-gray-600">
                  {t.enrolledAt}
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {students.map((student) => (
                <tr key={student.enrollmentId} className="hover:bg-gray-50/40">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {student.fullName}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{student.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        student.paymentStatus === "Paid"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {student.paymentStatus === "Paid" ? t.paid : t.unpaid}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(student.enrolledAt).toLocaleDateString(lang)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleRemoveStudent(student.studentId)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-red-600 transition hover:bg-red-50"
                      aria-label={`${t.removeStudent} ${student.fullName}`}
                    >
                      <UserMinus className="h-3.5 w-3.5" />
                      {t.removeStudent}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
