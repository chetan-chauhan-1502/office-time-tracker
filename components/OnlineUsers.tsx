"use client";

import { UsersRound } from "lucide-react";
import { useOnlineUsers } from "@/lib/useOnlineUsers";

export default function OnlineUsers() {
  const { count, status, error } = useOnlineUsers();
  const message = status === "connecting"
    ? "Connecting..."
    : status === "error"
      ? "Online count unavailable"
      : `${count} ${count === 1 ? "User" : "Users"} Online`;

  return (
    <div
      className={`online-users ${status === "error" ? "offline" : ""}`}
      role="status"
      aria-label={status === "error" && error ? error : message}
      title={status === "error" ? error ?? undefined : undefined}
    >
      <span className={`online-dot ${status === "connected" ? "active" : ""}`} />
      <UsersRound size={16} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
