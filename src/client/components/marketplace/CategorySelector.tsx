import { Layers } from "lucide-react";
import { OFFER_CATEGORIES, type OfferCategory } from "../../../shared/constants";
import { CATEGORY_ASSETS } from "../../assets/registry";

export interface CategorySelectorProps {
  value: OfferCategory | "all";
  onChange: (category: OfferCategory | "all") => void;
}

export function CategorySelector({ value, onChange }: CategorySelectorProps) {
  return (
    <div className="ss-studio-shelf" role="group" aria-label="Skill studio category filter">
      <button
        type="button"
        className={`ss-studio-tile ss-studio-tile--all ${value === "all" ? "ss-studio-tile--active" : ""}`.trim()}
        aria-pressed={value === "all"}
        onClick={() => onChange("all")}
      >
        <span className="ss-studio-tile__icon" aria-hidden="true">
          <Layers size={20} strokeWidth={2} />
        </span>
        <span className="ss-studio-tile__label">All Studios</span>
      </button>

      {OFFER_CATEGORIES.map((category) => {
        const asset = CATEGORY_ASSETS[category];
        const active = value === category;
        return (
          <button
            key={category}
            type="button"
            className={`ss-studio-tile ${active ? "ss-studio-tile--active" : ""}`.trim()}
            aria-pressed={active}
            onClick={() => onChange(category)}
          >
            <img
              src={asset.src}
              alt=""
              aria-hidden="true"
              width={64}
              height={64}
              loading="lazy"
              className="ss-studio-tile__thumb"
            />
            <span className="ss-studio-tile__label">{asset.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
