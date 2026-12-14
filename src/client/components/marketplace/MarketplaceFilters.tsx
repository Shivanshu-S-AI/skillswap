import { LayoutGrid, List, RotateCcw } from "lucide-react";
import type { OfferCategory, OfferLevel, OfferSort } from "../../../shared/constants";
import { Button, IconButton } from "../ui";
import { CategorySelector } from "./CategorySelector";
import { LevelSelector } from "./LevelSelector";
import { MarketplaceSearch } from "./MarketplaceSearch";
import { SortSelector } from "./SortSelector";

export interface MarketplaceFiltersProps {
  query: string;
  category: OfferCategory | "all";
  level: OfferLevel | "all";
  sort: OfferSort;
  layoutMode: "editorial" | "ledger";
  resultCount: number;
  onQueryChange: (q: string) => void;
  onCategoryChange: (c: OfferCategory | "all") => void;
  onLevelChange: (l: OfferLevel | "all") => void;
  onSortChange: (s: OfferSort) => void;
  onLayoutModeChange: (mode: "editorial" | "ledger") => void;
  onReset: () => void;
}

export function MarketplaceFilters({
  query,
  category,
  level,
  sort,
  layoutMode,
  resultCount,
  onQueryChange,
  onCategoryChange,
  onLevelChange,
  onSortChange,
  onLayoutModeChange,
  onReset,
}: MarketplaceFiltersProps) {
  const hasFilters =
    query.trim().length > 0 ||
    category !== "all" ||
    level !== "all" ||
    sort !== "featured";

  return (
    <section className="ss-marketplace-toolbar" aria-label="Marketplace filters">
      <div className="ss-marketplace-toolbar__row">
        <MarketplaceSearch value={query} onChange={onQueryChange} />

        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
          <SortSelector value={sort} onChange={onSortChange} />

          <div
            style={{ display: "inline-flex", gap: "4px" }}
            role="group"
            aria-label="Layout view"
          >
            <IconButton
              label="Editorial grid layout"
              aria-pressed={layoutMode === "editorial"}
              onClick={() => onLayoutModeChange("editorial")}
              style={
                layoutMode === "editorial"
                  ? { background: "var(--color-ink)", color: "var(--color-ink-inverse)", borderColor: "var(--color-ink)" }
                  : undefined
              }
            >
              <LayoutGrid size={15} aria-hidden="true" />
            </IconButton>
            <IconButton
              label="Ledger ticket layout"
              aria-pressed={layoutMode === "ledger"}
              onClick={() => onLayoutModeChange("ledger")}
              style={
                layoutMode === "ledger"
                  ? { background: "var(--color-ink)", color: "var(--color-ink-inverse)", borderColor: "var(--color-ink)" }
                  : undefined
              }
            >
              <List size={15} aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </div>

      <div className="ss-marketplace-toolbar__row">
        <CategorySelector value={category} onChange={onCategoryChange} />
      </div>

      <div
        className="ss-marketplace-toolbar__row"
        style={{
          paddingTop: "var(--space-3)",
          borderTop: "1px solid var(--rule-subtle)",
        }}
      >
        <LevelSelector value={level} onChange={onLevelChange} />

        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          <span
            className="mono"
            style={{ fontSize: "var(--text-xs)", color: "var(--color-ink-muted)" }}
          >
            {resultCount} {resultCount === 1 ? "OFFER" : "OFFERS"}
          </span>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={onReset}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
