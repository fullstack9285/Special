"use client";

import { useState, useEffect } from "react";
import { HubConnection } from "@microsoft/signalr";
import { Users, Hand, GraduationCap, ShieldCheck } from "lucide-react";

interface Participant {
  userId: string;
  fullName: string;
  role: "Teacher" | "Student" | "Admin";
  handRaised: boolean;
  joinedAt: string;
}

interface ParticipantListProps {
  connection: HubConnection;
  currentUserId: string;
  dictionary: any;
}

export function ParticipantList({
  connection,
  currentUserId,
  dictionary,
}: ParticipantListProps) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const lms = dictionary.lms || {};

  useEffect(() => {
    const handleUserJoined = (
      userId: string,
      fullName: string,
      role: "Teacher" | "Student" | "Admin"
    ) => {
      setParticipants((prev) => {
        // Avoid duplicates
        if (prev.some((p) => p.userId === userId)) return prev;
        return [
          ...prev,
          {
            userId,
            fullName,
            role,
            handRaised: false,
            joinedAt: new Date().toISOString(),
          },
        ];
      });
    };

    const handleUserLeft = (userId: string) => {
      setParticipants((prev) => prev.filter((p) => p.userId !== userId));
    };

    const handleHandStatusChanged = (
      userId: string,
      userName: string,
      isRaised: boolean
    ) => {
      setParticipants((prev) =>
        prev.map((p) =>
          p.userId === userId ? { ...p, handRaised: isRaised } : p
        )
      );
    };

    connection.on("UserJoined", handleUserJoined);
    connection.on("UserLeft", handleUserLeft);
    connection.on("HandStatusChanged", handleHandStatusChanged);

    return () => {
      connection.off("UserJoined", handleUserJoined);
      connection.off("UserLeft", handleUserLeft);
      connection.off("HandStatusChanged", handleHandStatusChanged);
    };
  }, [connection]);

  function getRoleIcon(role: string) {
    switch (role) {
      case "Teacher":
        return <GraduationCap className="w-3 h-3" />;
      case "Admin":
        return <ShieldCheck className="w-3 h-3" />;
      default:
        return null;
    }
  }

  function getRoleBadgeStyle(role: string) {
    switch (role) {
      case "Teacher":
        return "bg-blue-100 text-blue-700";
      case "Admin":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  }

  return (
    <div className="px-4 py-3">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Users className="w-4 h-4 text-blue-600" />
        <h3 className="text-xs font-bold text-gray-900">
          {lms.participants || "Participants"}
        </h3>
        <span className="text-xs text-gray-400 ml-auto">
          {participants.length}
        </span>
      </div>

      {/* Participant list */}
      <div className="space-y-1.5">
        {participants.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-4">
            {lms.noParticipants || "No participants yet"}
          </p>
        )}

        {participants.map((p) => (
          <div
            key={p.userId}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
              p.userId === currentUserId ? "bg-blue-50" : "bg-gray-50"
            }`}
          >
            {/* Avatar placeholder */}
            <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600 shrink-0">
              {p.fullName.charAt(0).toUpperCase()}
            </div>

            {/* Name + role */}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 truncate">
                {p.fullName}
                {p.userId === currentUserId && (
                  <span className="text-gray-400 ml-1">
                    ({lms.you || "You"})
                  </span>
                )}
              </p>
              <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium ${getRoleBadgeStyle(p.role)}`}
              >
                {getRoleIcon(p.role)}
                {p.role}
              </span>
            </div>

            {/* Hand raised indicator */}
            {p.handRaised && (
              <div className="w-6 h-6 rounded-full bg-yellow-100 flex items-center justify-center shrink-0">
                <Hand className="w-3.5 h-3.5 text-yellow-600" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
