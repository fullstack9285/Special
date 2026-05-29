"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, Video, Image, File, Upload, Loader2 } from "lucide-react";
import { classesApi } from "@/lib/api";

interface MaterialData {
  id: string;
  classId: string;
  fileUrl: string;
  fileName: string;
  fileType: "video" | "pdf" | "image" | "document";
  uploadedAt: string;
}

interface MaterialListProps {
  classId: string;
  canUpload: boolean;
  lang: string;
  dictionary: any;
}

const fileTypeIcon = {
  pdf: FileText,
  video: Video,
  image: Image,
  document: File,
};

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function MaterialList({
  classId,
  canUpload,
  lang,
  dictionary,
}: MaterialListProps) {
  const [materials, setMaterials] = useState<MaterialData[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchMaterials();
  }, [classId]);

  async function fetchMaterials() {
    setLoading(true);
    setError(null);
    try {
      const res = await classesApi.getMaterials(classId);
      const sorted = (res.data as MaterialData[]).sort(
        (a, b) =>
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
      setMaterials(sorted);
    } catch {
      setError(dictionary.lms.errorRetry);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload() {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await classesApi.uploadMaterial(classId, formData);
      const newMaterial = res.data as MaterialData;
      setMaterials((prev) => [newMaterial, ...prev]);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch {
      setUploadError(dictionary.lms.errorRetry);
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-center">
        <p className="text-sm text-red-600">{error}</p>
        <button
          onClick={fetchMaterials}
          className="mt-2 text-sm font-medium text-red-700 underline"
        >
          {dictionary.lms.retry}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">
        {dictionary.lms.materials}
      </h3>

      {/* Upload section */}
      {canUpload && (
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            disabled={uploading}
            className="block w-full text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100 disabled:opacity-50"
          />
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {dictionary.lms.uploadMaterial}
          </button>
        </div>
      )}

      {uploadError && (
        <p className="text-sm text-red-600">{uploadError}</p>
      )}

      {/* Materials list */}
      {materials.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          {dictionary.lms.noMaterials}
        </p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {materials.map((material) => {
            const Icon = fileTypeIcon[material.fileType] || File;
            return (
              <li
                key={material.id}
                onClick={() => window.open(material.fileUrl, "_blank")}
                className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-gray-50"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
                  <Icon className="h-5 w-5 text-indigo-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {material.fileName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDate(material.uploadedAt)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
