"use client";

import { useState, useEffect, useRef } from "react";
import { HubConnection } from "@microsoft/signalr";
import { ClipboardList, Clock } from "lucide-react";

interface AttendanceRecord {
  userId: string;
  fullName: string;
  joinedAt: Date;
  leftAt: Date | null;
  duration: number; // seconds
}

interface AttendanceTrackerProps {
  connection: HubConnection;
  dictionary: any;
}

export function AttendanceTracker({
  connection,
  dictionary,
}: AttendanceTrackerProps) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lms = dictionary.lms || {};

  useEffect(() => {
    const handleUserJoined = (
      userId: string,
      fullName: string,
      _role: string
    ) => {
      setRecords((prev) => {
        // If user already has a record and hasn't left, skip
        const existing = prev.find(
          (r) => r.userId === userId && r.leftAt === null
        );
        if (existing) return prev;

        return [
          ...prev,
          {
            userId,
            fullName,
            joinedAt: new Date(),
            leftAt: null,
            duration: 0,
          },
        ];
      });
    };

    const handleUserLeft = (userId: string) => {
      setRecords((prev) =>
        prev.map((r) => {
          if (r.userId === userId && r.leftAt === null) {
            const leftAt = new Date();
            const duration = Math.floor(
              (leftAt.getTime() - r.joinedAt.getTime()) / 1000
            );
            return { ...r, leftAt, duration };
          }
          return r;
        })
      );
    };

    connection.on("UserJoined", handleUserJoined);
    connection.on("UserLeft", handleUserLeft);

    return () => {
      connection.off("UserJoined", handleUserJoined);
      connection.off("UserLeft", handleUserLeft);
    };
  }, [connection]);

  // Live-updating duration counter
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setRecords((prev) =>
        prev.map((r) => {
          if (r.leftAt === null) {
            const duration = Math.floor(
              (Date.now() - r.joinedAt.getTime()) / 1000
            );
            return { ...r, duration };
          }
          return r;
        })
      );
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function formatDuration(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }

  function formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="px-4 py-3 border-t border-gray-200">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <ClipboardList className="w-4 h-4 text-blue-600" />
        <h3 className="text-xs font-bold text-gray-900">
          {lms.attendance || "Attendance"}
        </h3>
      </div>

      {/* Records */}
      <div className="space-y-2">
        {records.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-3">
            {lms.noAttendance || "No attendance records yet"}
          </p>
        )}

        {records.map((record, idx) => (
          <div
            key={`${record.userId}-${idx}`}
            className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg"
          >
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 truncate">
                {record.fullName}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] text-gray-500">
                  {lms.joined || "Joined"}: {formatTime(record.joinedAt)}
                </span>
                <span className="text-[10px] text-gray-500">
                  {record.leftAt
                    ? `${lms.left || "Left"}: ${formatTime(record.leftAt)}`
                    : lms.stillConnected || "Still connected"}
                </span>
              </div>
            </div>

            {/* Duration */}
            <div className="flex items-center gap-1 shrink-0">
              <Clock className="w-3 h-3 text-gray-400" />
              <span
                className={`text-[10px] font-medium ${
                  record.leftAt === null ? "text-green-600" : "text-gray-600"
                }`}
              >
                {formatDuration(record.duration)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
