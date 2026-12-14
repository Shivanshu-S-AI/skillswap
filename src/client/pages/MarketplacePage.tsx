import { useEffect, useState } from "react";
import { Compass, Sparkles, X } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import {
  OFFER_CATEGORIES,
  OFFER_LEVELS,
  OFFER_SORT_OPTIONS,
  type OfferCategory,
  type OfferLevel,
  type OfferSort,
} from "../../shared/constants";
import type { OfferSummary } from "../../shared/types";
import { api } from "../api/client";
import { EMPTY_STUDIO_ASSET, getMemberPortrait } from "../assets/registry";
import { MarketplaceFilters } from "../components/marketplace/MarketplaceFilters";
import { OfferCard } from "../components/marketplace/OfferCard";
import { OfferGrid } from "../components/marketplace/OfferGrid";
import { Badge, Button, EmptyState, LoadingState, Monogram } from "../components/ui";
import { useMember } from "../hooks/useMember";

const PERSONA_HINT_KEY = "skillswap.dismissPersonaHint";

function parseCategory(val: string | null): OfferCategory | "all" {
  return val && (OFFER_CATEGORIES as readonly string[]).includes(val)
    ? (val as OfferCategory)
    : "all";
}

function parseLevel(val: string | null): OfferLevel | "all" {
  return val && (OFFER_LEVELS as readonly string[]).includes(val)
    ? (val as OfferLevel)
    : "all";
}

function parseSort(val: string | null): OfferSort {
  return val && (OFFER_SORT_OPTIONS as readonly string[]).includes(val)
    ? (val as OfferSort)
    : "featured";
}

export function MarketplacePage() {
  const { activeMember, workspaceVersion } = useMember();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") ?? "";
  const category = parseCategory(searchParams.get("category"));
  const level = parseLevel(searchParams.get("level"));
  const sort = parseSort(searchParams.get("sort"));

  const [layoutMode, setLayoutMode] = useState<"editorial" | "ledger">("editorial");
  const [offers, setOffers] = useState<OfferSummary[]>([]);
  const [recommended, setRecommended] = useState<OfferSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPersonaHint, setShowPersonaHint] = useState(() => {
    try {
      return window.sessionStorage.getItem(PERSONA_HINT_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const dismissHint = () => {
    setShowPersonaHint(false);
    try {
      window.sessionStorage.setItem(PERSONA_HINT_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  const updateParam = (key: string, value: string | null) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value || value === "all" || (key === "sort" && value === "featured")) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
        return next;
      },
      { replace: true }
    );
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      api
        .listOffers({ q: query, category, level, sort }, controller.signal)
        .then((data) => setOffers(data))
        .catch((err) => {
          if ((err as Error).name === "AbortError") return;
          setError(err instanceof Error ? err.message : "Failed to load offers");
        })
        .finally(() => setLoading(false));
    }, 100);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, category, level, sort, workspaceVersion]);

  useEffect(() => {
    if (!activeMember) return;
    const controller = new AbortController();
    api
      .listRecommendedOffers(controller.signal)
      .then((data) => setRecommended(data))
      .catch(() => setRecommended([]));
    return () => controller.abort();
  }, [activeMember, workspaceVersion]);

  const hasActiveFilter =
    query.trim().length > 0 || category !== "all" || level !== "all";

  return (
    <div>
      <header className="ss-page-head">
        <h1 className="ss-page-head__title">Explore Studios</h1>
        {activeMember && (
          <div className="ss-page-head__meta">
            <Badge tone="neutral">{activeMember.name}</Badge>
            <Badge tone="burgundy">{activeMember.creditBalance} CR</Badge>
          </div>
        )}
      </header>

      {showPersonaHint && activeMember && (
        <div className="ss-persona-banner" role="status">
          <div className="ss-persona-banner__left">
            <Monogram
              code={activeMember.avatarCode}
              accentColor={activeMember.accentColor}
              imageSrc={getMemberPortrait(activeMember.id)}
              size="sm"
            />
            <span>
              Exploring sandbox as <strong>{activeMember.name}</strong> ({activeMember.creditBalance} CR)
            </span>
          </div>
          <div className="ss-persona-banner__actions">
            <Link to="/select-member" className="ss-btn ss-btn--secondary ss-btn--sm">
              Switch
            </Link>
            <button
              type="button"
              className="ss-persona-banner__close"
              onClick={dismissHint}
              aria-label="Dismiss sandbox banner"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <MarketplaceFilters
        query={query}
        category={category}
        level={level}
        sort={sort}
        layoutMode={layoutMode}
        resultCount={offers.length}
        onQueryChange={(val) => updateParam("q", val)}
        onCategoryChange={(val) => updateParam("category", val)}
        onLevelChange={(val) => updateParam("level", val)}
        onSortChange={(val) => updateParam("sort", val)}
        onLayoutModeChange={setLayoutMode}
        onReset={resetFilters}
      />

      {!hasActiveFilter && recommended.length > 0 && (
        <section className="ss-rec-strip" aria-label="Recommended offers">
          <div className="ss-rec-strip__head">
            <div className="ss-rec-strip__title-row">
              <Sparkles size={16} color="var(--clay-secondary)" aria-hidden="true" />
              <h2 className="ss-rec-strip__title">Recommended for You</h2>
            </div>
            <Badge tone="burgundy">From your sessions</Badge>
          </div>
          <div className="ss-rec-grid">
            {recommended.map((offer) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                variant="compact"
                memberBalance={activeMember?.creditBalance ?? null}
              />
            ))}
          </div>
        </section>
      )}

      {loading ? (
        <LoadingState rows={5} label="Loading skill offers" />
      ) : error ? (
        <div className="ss-panel" role="alert">
          {error}
        </div>
      ) : offers.length === 0 ? (
        <EmptyState
          icon={<Compass size={20} />}
          artwork={
            <img
              src={EMPTY_STUDIO_ASSET.src}
              alt=""
              width={160}
              height={120}
              loading="lazy"
            />
          }
          title="No Matching Offers"
          note="Adjust search terms or studio filters."
          action={
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <OfferGrid
          offers={offers}
          activeMemberId={activeMember?.id ?? null}
          memberBalance={activeMember?.creditBalance ?? null}
          layoutMode={layoutMode}
        />
      )}
    </div>
  );
}
