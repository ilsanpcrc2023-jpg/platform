"use client";

import { useEffect } from "react";

export default function Toast({
  message,
  onClose,
  duration = 5000,
}: {
  message: string;
  onClose: () => void;
  duration?: number;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [onClose, duration]);

  if (!message) return null;
  return (
    <div className="toast" onClick={onClose} role="status">
      {message}
    </div>
  );
}
