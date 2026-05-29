"use client";

import { useState, useEffect } from "react";
import { Plus, RefreshCw, AlertCircle, Loader2, BookOpen } from "lucide-react";
import ClassCard, { ClassData } from "@/components/features/ClassCard";
import { classesApi } from "@/lib/api";

interface TeacherDashboardClientProps {
  lang: string;
  dictionary: any;
}

interface FieldErrors {
  title?: string;
  description?: string;
  category?: string;
  price?: string;
  general?: string;
}

export default function TeacherDashboardClient({ lang, dictionary }: TeacherDashboardClientProps) {
  const t = dictionary.lms;

  // Data state
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  // Create form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [creating, setCreating] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  // Fetch classes on mount
  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    setLoading(true);
    setFetchError(false);
    try {
      const response = await classesApi.getAll();
      setClasses(response.data || []);
    } catch {
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("");
    setPrice("");
    setFieldErrors({});
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    // Client-side validation: title must be non-empty after trimming
    if (!title.trim()) {
      setFieldErrors({ title: "Class name is required" });
      return;
    }

    setCreating(true);
    try {
      const payload: any = {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        price: price ? parseFloat(price) : 0,
      };

      const response = await classesApi.create(payload);
      const newClass: ClassData = response.data;
      setClasses((prev) => [...prev, newClass]);
      setShowCreateForm(false);
      resetForm();
    } catch (err: any) {
      // Handle 400 validation errors from API
      if (err.response?.status === 400) {
        const apiErrors = err.response.data?.errors || err.response.data;
        if (typeof apiErrors === "object" && apiErrors !== null) {
          const mapped: FieldErrors = {};
          // Map common API error field names
          if (apiErrors.Title || apiErrors.title) mapped.title = (apiErrors.Title || apiErrors.title)?.[0] || apiErrors.Title || apiErrors.title;
          if (apiErrors.Description || apiErrors.description) mapped.description = (apiErrors.Description || apiErrors.description)?.[0] || apiErrors.Description || apiErrors.description;
          if (apiErrors.Category || apiErrors.category) mapped.category = (apiErrors.Category || apiErrors.category)?.[0] || apiErrors.Category || apiErrors.category;
          if (apiErrors.Price || apiErrors.price) mapped.price = (apiErrors.Price || apiErrors.price)?.[0] || apiErrors.Price || apiErrors.price;
          if (Object.keys(mapped).length > 0) {
            setFieldErrors(mapped);
          } else {
            setFieldErrors({ general: err.response.data?.message || "Validation failed" });
          }
        } else {
          setFieldErrors({ general: "Validation failed" });
        }
      } else {
        setFieldErrors({ general: t.errorRetry });
      }
    } finally {
      setCreating(false);
    }
  };

  // Error state with retry
  if (fetchError && !loading) {
    return (
      <div className="container-page py-8 animate-fade-in">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
          <p className="text-sm text-gray-600 mb-4">{t.errorRetry}</p>
          <button
            onClick={fetchClasses}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            {t.retry}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
            {t.teacherDashboard}
          </h1>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          {t.createClass}
        </button>
      </div>

      {/* Create Class Form (inline toggle) */}
      {showCreateForm && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm animate-fade-in">
          <form onSubmit={handleCreateClass} className="space-y-4">
            {fieldErrors.general && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
                {fieldErrors.general}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  {t.className} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Mathematics 101"
                  className={`block w-full px-3 py-2.5 bg-white border rounded-xl text-sm outline-none transition-all ${
                    fieldErrors.title ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-blue-500"
                  }`}
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  {t.classCategory}
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Science, Math, Language"
                  className={`block w-full px-3 py-2.5 bg-white border rounded-xl text-sm outline-none transition-all ${
                    fieldErrors.category ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-blue-500"
                  }`}
                />
                {fieldErrors.category && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.category}</p>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                {t.classDescription}
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the class..."
                className={`block w-full px-3 py-2.5 bg-white border rounded-xl text-sm outline-none transition-all resize-none ${
                  fieldErrors.description ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-blue-500"
                }`}
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.description}</p>
              )}
            </div>

            {/* Price */}
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                {t.classPrice}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className={`block w-full px-3 py-2.5 bg-white border rounded-xl text-sm outline-none transition-all ${
                  fieldErrors.price ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-blue-500"
                }`}
              />
              {fieldErrors.price && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.price}</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  resetForm();
                }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-semibold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                {t.createClass}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      )}

      {/* Empty state */}
      {!loading && classes.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BookOpen className="w-12 h-12 text-gray-300 mb-4" />
          <p className="text-sm text-gray-500">{t.noClasses}</p>
        </div>
      )}

      {/* Classes grid — responsive: 1 col < 768px, 2 col md, 3 col lg */}
      {!loading && classes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <ClassCard
              key={cls.id}
              classData={cls}
              lang={lang}
              role="teacher"
              dictionary={dictionary}
            />
          ))}
        </div>
      )}
    </div>
  );
}
