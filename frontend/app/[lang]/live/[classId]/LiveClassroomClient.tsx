"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { HubConnection } from "@microsoft/signalr";
import signalrManager from "@/lib/signalr";
import { ChatPanel } from "@/components/features/ChatPanel";
import { ParticipantList } from "@/components/features/ParticipantList";
import { AttendanceTracker } from "@/components/features/AttendanceTracker";
import { LogOut, Hand, Video } from "lucide-react";

interface LiveClassroomClientProps {
  lang: string;
  classId: string;
  dictionary: any;
}

export default function LiveClassroomClient({
  lang,
  classId,
  dictionary,
}: LiveClassroomClientProps) {
  const router = useRouter();
  const [connection, setConnection] = useState<HubConnection | null>(null);
  const [connectionState, setConnectionState] = useState<
    "connecting" | "connected" | "reconnecting" | "denied"
  >("connecting");
  const [accessDeniedMessage, setAccessDeniedMessage] = useState("");
  const [handRaised, setHandRaised] = useState(false);

  // User info from localStorage
  const [userId, setUserId] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"Teacher" | "Student" | "Admin">("Student");

  const redirectTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lms = dictionary.lms || {};

  useEffect(() => {
    const token = localStorage.getItem("token") || "";
    const storedUserId = localStorage.getItem("userId") || "";
    const storedFullName = localStorage.getItem("fullName") || "";
    const storedRole = (localStorage.getItem("role") || "Student") as
      | "Teacher"
      | "Student"
      | "Admin";

    setUserId(storedUserId);
    setFullName(storedFullName);
    setRole(storedRole);

    let mounted = true;

    async function connectToHub() {
      try {
        const conn = await signalrManager.connect("live-class", {
          queryParams: { classId },
          onReconnecting: () => {
            if (mounted) setConnectionState("reconnecting");
          },
          onReconnected: () => {
            if (mounted) setConnectionState("connected");
          },
          onClose: () => {
            if (mounted) setConnectionState("connecting");
          },
        });

        if (!mounted) return;

        conn.on("AccessDenied", (data: { message: string }) => {
          setConnectionState("denied");
          setAccessDeniedMessage(data.message || lms.accessDenied || "Access Denied");
          redirectTimerRef.current = setTimeout(() => {
            router.push(`/${lang}/student`);
          }, 3000);
        });

        setConnection(conn);
        setConnectionState("connected");
      } catch {
        if (mounted) setConnectionState("connecting");
      }
    }

    connectToHub();

    return () => {
      mounted = false;
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
      signalrManager.disconnect("live-class");
    };
  }, [classId, lang, router, lms.accessDenied]);

  const handleLeave = useCallback(() => {
    signalrManager.disconnect("live-class");
    router.push(`/${lang}/${role === "Teacher" ? "teacher" : "student"}`);
  }, [lang, role, router]);

  const toggleHandRaise = useCallback(async () => {
    if (!connection) return;
    const newState = !handRaised;
    try {
      await connection.invoke("RaiseHand", classId, newState);
      setHandRaised(newState);
    } catch {
      // silent fail
    }
  }, [connection, classId, handRaised]);

  // Access Denied Modal
  if (connectionState === "denied") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="bg-white rounded-2xl p-8 max-w-sm mx-4 text-center shadow-2xl">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <LogOut className="w-6 h-6 text-red-600" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">
            {lms.accessDenied || "Access Denied"}
          </h2>
          <p className="text-sm text-gray-600 mb-4">{accessDeniedMessage}</p>
          <p className="text-xs text-gray-400">
            {lms.redirecting || "Redirecting to dashboard..."}
          </p>
        </div>
      </div>
    );
  }

  // Connecting overlay
  if (connectionState === "connecting") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/90">
        <div className="text-center">
          <div className="w-10 h-10 mx-auto mb-4 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-gray-700">
            {lms.connecting || "Connecting..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Reconnecting banner */}
      {connectionState === "reconnecting" && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2 text-center">
          <p className="text-xs font-medium text-yellow-800">
            {lms.reconnecting || "Reconnecting..."}
          </p>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
            <Video className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-gray-900">
              {lms.liveClass || "Live Class"}
            </h1>
            <p className="text-xs text-gray-500">ID: {classId}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Hand raise for students */}
          {role === "Student" && (
            <button
              onClick={toggleHandRaise}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                handRaised
                  ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
                  : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
              }`}
            >
              <Hand className="w-4 h-4" />
              <span>
                {handRaised
                  ? lms.lowerHand || "Lower Hand"
                  : lms.raiseHand || "Raise Hand"}
              </span>
            </button>
          )}

          {/* Leave button */}
          <button
            onClick={handleLeave}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{lms.leave || "Leave"}</span>
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Video / Content area */}
        <div className="flex-1 p-4 sm:p-6">
          <div className="w-full h-64 sm:h-80 lg:h-full bg-gray-900 rounded-2xl flex items-center justify-center">
            <div className="text-center">
              <Video className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-sm text-gray-400">
                {lms.videoPlaceholder || "Video content area"}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar: Chat + Participants (stacked on mobile, side-by-side on lg) */}
        <div className="w-full lg:w-[420px] border-t lg:border-t-0 lg:border-l border-gray-200 flex flex-col sm:flex-row lg:flex-col overflow-hidden">
          {/* Chat Panel */}
          <div className="flex-1 min-h-0 sm:w-1/2 lg:w-full border-b sm:border-b-0 sm:border-r lg:border-b lg:border-r-0 border-gray-200">
            {connection && (
              <ChatPanel
                connection={connection}
                classId={classId}
                currentUserId={userId}
                dictionary={dictionary}
              />
            )}
          </div>

          {/* Participants + Attendance */}
          <div className="sm:w-1/2 lg:w-full overflow-y-auto">
            {connection && (
              <ParticipantList
                connection={connection}
                currentUserId={userId}
                dictionary={dictionary}
              />
            )}

            {/* Attendance tracker - teacher only */}
            {role === "Teacher" && connection && (
              <AttendanceTracker
                connection={connection}
                dictionary={dictionary}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
