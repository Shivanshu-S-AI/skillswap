import { OFFER_LEVELS, type OfferLevel } from "../../../shared/constants";

export interface LevelSelectorProps {
  value: OfferLevel | "all";
  onChange: (level: OfferLevel | "all") => void;
}

export function LevelSelector({ value, onChange }: LevelSelectorProps) {
  return (
    <div className="ss-chip-group" role="group" aria-label="Proficiency level filter">
      <button
        type="button"
        className={`ss-filter-chip ${value === "all" ? "ss-filter-chip--active" : ""}`.trim()}
        aria-pressed={value === "all"}
        onClick={() => onChange("all")}
      >
        All Levels
      </button>
      {OFFER_LEVELS.map((level) => {
        const active = value === level;
        return (
          <button
            key={level}
            type="button"
            className={`ss-filter-chip ${active ? "ss-filter-chip--active" : ""}`.trim()}
            aria-pressed={active}
            onClick={() => onChange(level)}
          >
            {level}
          </button>
        );
      })}
    </div>
  );
}
