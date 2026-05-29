"use client";

import { useState, useEffect, useRef } from "react";
import { HubConnection } from "@microsoft/signalr";
import signalrManager from "@/lib/signalr";
import { Bell, Video, FileText, Info, X } from "lucide-react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "live-started" | "material-uploaded" | "general";
  timestamp: string;
  classId?: string;
  read: boolean;
}

interface NotificationBellProps {
  lang?: string;
}

export function NotificationBell({ lang }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [connection, setConnection] = useState<HubConnection | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    let mounted = true;

    async function connectToHub() {
      try {
        const conn = await signalrManager.connect("notifications", {
          onReconnecting: () => {
            // Silent reconnection
          },
          onReconnected: () => {
            // Silent reconnection
          },
          onClose: () => {
            // Silent - will auto-reconnect
          },
        });

        if (!mounted) return;

        conn.on(
          "ReceiveNotification",
          (data: {
            id: string;
            title: string;
            message: string;
            type: "live-started" | "material-uploaded" | "general";
            timestamp: string;
            classId?: string;
          }) => {
            const notification: NotificationItem = {
              ...data,
              read: false,
            };
            setNotifications((prev) => [notification, ...prev].slice(0, 20));
          }
        );

        setConnection(conn);
      } catch {
        // Silent fail - will retry via manager
      }
    }

    connectToHub();

    return () => {
      mounted = false;
      signalrManager.disconnect("notifications");
    };
  }, []);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function markAsRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  function markAllAsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function getTypeIcon(type: string) {
    switch (type) {
      case "live-started":
        return <Video className="w-3.5 h-3.5 text-red-500" />;
      case "material-uploaded":
        return <FileText className="w-3.5 h-3.5 text-green-500" />;
      default:
        return <Info className="w-3.5 h-3.5 text-blue-500" />;
    }
  }

  function formatTimestamp(timestamp: string): string {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMin = Math.floor(diffMs / 60000);

      if (diffMin < 1) return "Just now";
      if (diffMin < 60) return `${diffMin}m ago`;
      const diffHours = Math.floor(diffMin / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      return date.toLocaleDateString();
    } catch {
      return "";
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center justify-center w-10 h-10 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold min-w-[18px] h-[18px]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-gray-100 shadow-xl z-50 overflow-hidden animate-fade-in">
          {/* Dropdown header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h4 className="text-xs font-bold text-gray-900">Notifications</h4>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-[10px] font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Notification list */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <div className="px-4 py-8 text-center">
                <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-xs text-gray-400">No notifications yet</p>
              </div>
            )}

            {notifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => markAsRead(notification.id)}
                className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-50 last:border-b-0 ${
                  !notification.read ? "bg-blue-50/30" : ""
                }`}
              >
                {/* Type icon */}
                <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
                  {getTypeIcon(notification.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-900 truncate">
                    {notification.title}
                  </p>
                  <p className="text-[10px] text-gray-500 line-clamp-2 mt-0.5">
                    {notification.message}
                  </p>
                  <span className="text-[10px] text-gray-400 mt-1 block">
                    {formatTimestamp(notification.timestamp)}
                  </span>
                </div>

                {/* Unread dot */}
                {!notification.read && (
                  <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
