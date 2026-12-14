import { useRef } from "react";
import type { SessionItem } from "../../../shared/types";
import { runStaggerCards, useGsapScope } from "../../motion/gsap";
import { SessionCard } from "./SessionCard";

export interface SessionTimelineProps {
  sessions: SessionItem[];
  perspective: "learner" | "mentor";
  onCancel?: (bookingId: string) => Promise<void>;
  onComplete?: (bookingId: string) => Promise<void>;
  onRate?: (bookingId: string, score: number, comment: string) => Promise<void>;
}

export function SessionTimeline({
  sessions,
  perspective,
  onCancel,
  onComplete,
  onRate,
}: SessionTimelineProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const sig = sessions.map((s) => `${s.id}:${s.status}:${s.hasRating}`).join(",");

  useGsapScope(
    listRef,
    () => {
      if (listRef.current) {
        runStaggerCards(listRef.current);
      }
    },
    [sig]
  );

  return (
    <div
      ref={listRef}
      style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}
    >
      {sessions.map((session) => (
        <SessionCard
          key={session.id}
          session={session}
          perspective={perspective}
          onCancel={onCancel}
          onComplete={onComplete}
          onRate={onRate}
        />
      ))}
    </div>
  );
}
