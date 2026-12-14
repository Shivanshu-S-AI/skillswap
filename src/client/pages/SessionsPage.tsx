import { useCallback, useEffect, useState } from "react";
import { CalendarDays, List } from "lucide-react";
import type { SessionStatusType } from "../../shared/constants";
import type { SessionsOverview } from "../../shared/types";
import { api } from "../api/client";
import { SessionCalendar } from "../components/sessions/SessionCalendar";
import { SessionEmptyState } from "../components/sessions/SessionEmptyState";
import { SessionTimeline } from "../components/sessions/SessionTimeline";
import { Badge, IconButton, LoadingState, Tabs } from "../components/ui";
import { useMember } from "../hooks/useMember";
import { useToast } from "../hooks/useToast";

export function SessionsPage() {
  const { activeMember, workspaceVersion, refreshWorkspace } = useMember();
  const { pushToast } = useToast();
  const [status, setStatus] = useState<SessionStatusType>("booked");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [overview, setOverview] = useState<SessionsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(
    async (signal?: AbortSignal) => {
      if (!activeMember) return;
      setError(null);
      try {
        const data = await api.getSessions(status, signal);
        setOverview(data);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load sessions");
      } finally {
        setLoading(false);
      }
    },
    [activeMember, status]
  );

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    void loadSessions(controller.signal);
    return () => controller.abort();
  }, [loadSessions, workspaceVersion]);

  const handleCancel = async (bookingId: string) => {
    const res = await api.cancelBooking(bookingId);
    pushToast(
      `Cancelled ${res.bookingCode} (+${res.refundCredits} CR refund)`,
      "success"
    );
    await Promise.all([loadSessions(), refreshWorkspace()]);
  };

  const handleRate = async (
    bookingId: string,
    score: number,
    comment: string
  ) => {
    const res = await api.submitRating(bookingId, { score, comment });
    pushToast(
      `Rated ${score}.0 · Offer avg ${res.offerAverageRating.toFixed(1)}`,
      "success"
    );
    await loadSessions();
  };

  const tabs = [
    { id: "booked" as const, label: "Booked", count: overview?.counts.booked ?? 0 },
    {
      id: "completed" as const,
      label: "Completed",
      count: overview?.counts.completed ?? 0,
    },
    {
      id: "cancelled" as const,
      label: "Cancelled",
      count: overview?.counts.cancelled ?? 0,
    },
  ];

  return (
    <div>
      <header className="ss-page-head">
        <h1 className="ss-page-head__title">My Sessions</h1>
        <div className="ss-page-head__meta">
          {activeMember && <Badge tone="neutral">{activeMember.name}</Badge>}
          {status === "booked" && (
            <div style={{ display: "inline-flex", gap: "4px" }} role="group" aria-label="Session view">
              <IconButton
                label="List view"
                aria-pressed={viewMode === "list"}
                onClick={() => setViewMode("list")}
                style={
                  viewMode === "list"
                    ? { background: "var(--color-ink)", color: "var(--color-ink-inverse)", borderColor: "var(--color-ink)" }
                    : undefined
                }
              >
                <List size={15} aria-hidden="true" />
              </IconButton>
              <IconButton
                label="7-day calendar view"
                aria-pressed={viewMode === "calendar"}
                onClick={() => setViewMode("calendar")}
                style={
                  viewMode === "calendar"
                    ? { background: "var(--color-ink)", color: "var(--color-ink-inverse)", borderColor: "var(--color-ink)" }
                    : undefined
                }
              >
                <CalendarDays size={15} aria-hidden="true" />
              </IconButton>
            </div>
          )}
        </div>
      </header>

      <div style={{ marginBottom: "var(--space-6)" }}>
        <Tabs
          items={tabs}
          activeId={status}
          onChange={(next) => {
            setStatus(next);
            if (next !== "booked") setViewMode("list");
          }}
          ariaLabel="Session status"
        />
      </div>

      {loading && !overview ? (
        <LoadingState rows={3} label="Loading sessions" />
      ) : error ? (
        <div className="ss-panel" role="alert">
          {error}
        </div>
      ) : status === "booked" && viewMode === "calendar" && overview ? (
        <SessionCalendar sessions={overview.sessions} />
      ) : overview && overview.sessions.length > 0 ? (
        <SessionTimeline
          sessions={overview.sessions}
          perspective="learner"
          onCancel={handleCancel}
          onRate={handleRate}
        />
      ) : (
        <SessionEmptyState status={status} />
      )}
    </div>
  );
}
