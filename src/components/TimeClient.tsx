"use client";

import { useState, useEffect } from "react";

export default function TimeClient() {
  const [time, setTime] = useState<string>("");
  const [date, setDate] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      );
      setDate(
        now.toLocaleDateString("ko-KR", {
          month: "short",
          day: "numeric",
          weekday: "short",
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!time) return null;

  return (
    <div className="glass-card px-4 py-2">
      <p className="text-lg font-mono glow-text">{time}</p>
      <p className="text-xs opacity-50">{date}</p>
    </div>
  );
}
