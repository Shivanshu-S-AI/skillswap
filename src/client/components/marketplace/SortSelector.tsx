import type { OfferSort } from "../../../shared/constants";

export interface SortSelectorProps {
  value: OfferSort;
  onChange: (sort: OfferSort) => void;
}

export function SortSelector({ value, onChange }: SortSelectorProps) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-2)" }}>
      <label
        htmlFor="marketplace-sort"
        className="mono"
        style={{ fontSize: "var(--text-xs)", color: "var(--color-ink-muted)" }}
      >
        SORT
      </label>
      <select
        id="marketplace-sort"
        className="ss-select"
        style={{ width: "auto", minWidth: "178px" }}
        value={value}
        onChange={(e) => onChange(e.target.value as OfferSort)}
      >
        <option value="featured">Dispatch Order</option>
        <option value="rating_desc">Rating: High to Low</option>
        <option value="cost_asc">Cost: Low to High</option>
        <option value="cost_desc">Cost: High to Low</option>
      </select>
    </div>
  );
}
