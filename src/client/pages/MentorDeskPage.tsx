import { useCallback, useEffect, useState } from "react";
import { Briefcase, Inbox } from "lucide-react";
import type { MentorDeskOverview, OfferDetail } from "../../shared/types";
import { api } from "../api/client";
import { EMPTY_STUDIO_ASSET } from "../assets/registry";
import { MentorOfferCard } from "../components/mentor/MentorOfferCard";
import { MentorOverview } from "../components/mentor/MentorOverview";
import { OfferForm } from "../components/mentor/OfferForm";
import { SessionTimeline } from "../components/sessions/SessionTimeline";
import { Badge, EmptyState, LoadingState, Tabs } from "../components/ui";
import { useMember } from "../hooks/useMember";
import { useToast } from "../hooks/useToast";

type MentorTab = "offers" | "incoming" | "create";

export function MentorDeskPage() {
  const { activeMember, workspaceVersion, refreshWorkspace } = useMember();
  const { pushToast } = useToast();
  const [tab, setTab] = useState<MentorTab>("offers");
  const [data, setData] = useState<MentorDeskOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMentorDesk = useCallback(
    async (signal?: AbortSignal) => {
      if (!activeMember) return;
      setError(null);
      try {
        const res = await api.getMentorDesk(signal);
        setData(res);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load mentor desk");
      } finally {
        setLoading(false);
      }
    },
    [activeMember]
  );

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    void loadMentorDesk(controller.signal);
    return () => controller.abort();
  }, [loadMentorDesk, workspaceVersion]);

  const handleOfferCreated = async (offer: OfferDetail) => {
    pushToast(`Published ${offer.serialCode}: ${offer.title}`, "success");
    await Promise.all([loadMentorDesk(), refreshWorkspace()]);
    setTab("offers");
  };

  const handleCompleteSession = async (bookingId: string) => {
    const res = await api.completeBooking(bookingId);
    pushToast(
      `Completed ${res.bookingCode} (+${res.earnedCredits} CR earned)`,
      "success"
    );
    await Promise.all([loadMentorDesk(), refreshWorkspace()]);
  };

  const tabs = [
    { id: "offers" as const, label: "My Offers", count: data?.offers.length ?? 0 },
    {
      id: "incoming" as const,
      label: "Incoming Bookings",
      count: data?.incomingBookings.length ?? 0,
    },
    { id: "create" as const, label: "Publish Offer" },
  ];

  return (
    <div>
      <header className="ss-page-head">
        <h1 className="ss-page-head__title">Teaching Studio</h1>
        {activeMember && <Badge tone="burgundy">{activeMember.name}</Badge>}
      </header>

      {loading && !data ? (
        <LoadingState rows={4} label="Loading teaching studio" />
      ) : error ? (
        <div className="ss-panel" role="alert">
          {error}
        </div>
      ) : data ? (
        <>
          <MentorOverview stats={data.stats} />

          <div className="ss-tabs-spacer">
            <Tabs
              items={tabs}
              activeId={tab}
              onChange={setTab}
              ariaLabel="Teaching studio sections"
            />
          </div>

          {tab === "offers" &&
            (data.offers.length > 0 ? (
              <div className="ss-member-grid">
                {data.offers.map((offer) => (
                  <MentorOfferCard key={offer.id} offer={offer} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Briefcase size={20} />}
                artwork={
                  <img
                    src={EMPTY_STUDIO_ASSET.src}
                    alt=""
                    width={160}
                    height={120}
                    loading="lazy"
                  />
                }
                title="No Published Offers"
                note="Use Publish Offer to open a teaching studio block."
              />
            ))}

          {tab === "incoming" &&
            (data.incomingBookings.length > 0 ? (
              <SessionTimeline
                sessions={data.incomingBookings}
                perspective="mentor"
                onComplete={handleCompleteSession}
              />
            ) : (
              <EmptyState
                icon={<Inbox size={20} />}
                artwork={
                  <img
                    src={EMPTY_STUDIO_ASSET.src}
                    alt=""
                    width={160}
                    height={120}
                    loading="lazy"
                  />
                }
                title="No Incoming Bookings"
                note="Learner bookings appear here sorted by session start time."
              />
            ))}

          {tab === "create" && <OfferForm onCreated={handleOfferCreated} />}
        </>
      ) : null}
    </div>
  );
}
