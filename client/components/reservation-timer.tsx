'use client';

import { useEffect, useState } from 'react';

interface ReservationTimerProps {
  expiresAt: string;
  onExpire?: () => void;
}

/**
 * Countdown timer for the 60-second reservation window.
 * Shows remaining time with visual urgency when time is running low.
 */
export function ReservationTimer({ expiresAt, onExpire }: ReservationTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const diff = new Date(expiresAt).getTime() - Date.now();
    return Math.max(0, Math.floor(diff / 1000));
  });

  useEffect(() => {
    if (secondsLeft <= 0) {
      onExpire?.();
      return;
    }

    const timer = setInterval(() => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      const remaining = Math.max(0, Math.floor(diff / 1000));
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
        onExpire?.();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt, onExpire, secondsLeft]);

  // Color coding: green > 30s, yellow 10-30s, red < 10s
  const colorClass =
    secondsLeft > 30
      ? 'text-green-600'
      : secondsLeft > 10
        ? 'text-yellow-600'
        : 'text-red-600 animate-pulse';

  const minutes = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <span className={`font-mono text-lg font-bold ${colorClass}`}>
      {minutes}:{secs.toString().padStart(2, '0')}
    </span>
  );
}
