import { Search, X } from "lucide-react";

export interface MarketplaceSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function MarketplaceSearch({ value, onChange }: MarketplaceSearchProps) {
  return (
    <div className="ss-search-box">
      <Search size={15} className="ss-search-box__icon" aria-hidden="true" />
      <label htmlFor="marketplace-search" className="sr-only">
        Search skill or mentor
      </label>
      <input
        id="marketplace-search"
        type="search"
        className="ss-input ss-search-box__input"
        placeholder="Search skill or mentor…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value.length > 0 && (
        <button
          type="button"
          className="ss-search-box__clear"
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
