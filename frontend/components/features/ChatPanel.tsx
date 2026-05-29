"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { HubConnection } from "@microsoft/signalr";
import { Send, MessageCircle } from "lucide-react";

interface ChatMessage {
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isOwn: boolean;
}

interface ChatPanelProps {
  connection: HubConnection;
  classId: string;
  currentUserId: string;
  dictionary: any;
}

export function ChatPanel({
  connection,
  classId,
  currentUserId,
  dictionary,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lms = dictionary.lms || {};

  useEffect(() => {
    const handler = (
      senderId: string,
      senderName: string,
      text: string,
      timestamp: string
    ) => {
      const msg: ChatMessage = {
        senderId,
        senderName,
        text,
        timestamp,
        isOwn: senderId === currentUserId,
      };
      setMessages((prev) => [...prev, msg]);
    };

    connection.on("ReceiveMessage", handler);

    return () => {
      connection.off("ReceiveMessage", handler);
    };
  }, [connection, currentUserId]);

  // Auto-scroll to newest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!inputText.trim() || sending) return;

    setSending(true);
    try {
      await connection.invoke("SendMessage", classId, inputText.trim());
      setInputText("");
    } catch {
      // silent fail
    } finally {
      setSending(false);
    }
  }, [connection, classId, inputText, sending]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  function formatTime(timestamp: string): string {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  }

  return (
    <div className="flex flex-col h-full min-h-[300px] lg:min-h-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2">
        <MessageCircle className="w-4 h-4 text-blue-600" />
        <h3 className="text-xs font-bold text-gray-900">
          {lms.chat || "Chat"}
        </h3>
        <span className="text-xs text-gray-400 ml-auto">
          {messages.length} {messages.length === 1 ? "message" : "messages"}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-8">
            {lms.noMessages || "No messages yet"}
          </p>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${msg.isOwn ? "items-end" : "items-start"}`}
          >
            {!msg.isOwn && (
              <span className="text-[10px] font-medium text-gray-500 mb-0.5 px-1">
                {msg.senderName}
              </span>
            )}
            <div
              className={`max-w-[80%] px-3 py-2 rounded-xl text-xs ${
                msg.isOwn
                  ? "bg-blue-600 text-white rounded-br-sm"
                  : "bg-gray-100 text-gray-800 rounded-bl-sm"
              }`}
            >
              <p className="break-words">{msg.text}</p>
            </div>
            <span className="text-[10px] text-gray-400 mt-0.5 px-1">
              {formatTime(msg.timestamp)}
            </span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={lms.typeMessage || "Type a message..."}
            className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || sending}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
