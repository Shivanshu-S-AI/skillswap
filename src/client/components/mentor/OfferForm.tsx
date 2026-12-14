import { useState } from "react";
import { AlertCircle, Plus, Trash2 } from "lucide-react";
import {
  OFFER_CATEGORIES,
  OFFER_DURATIONS,
  OFFER_LEVELS,
  type OfferCategory,
  type OfferLevel,
} from "../../../shared/constants";
import type { OfferDetail } from "../../../shared/types";
import { api } from "../../api/client";
import { Button, IconButton } from "../ui";

export interface OfferFormProps {
  onCreated: (offer: OfferDetail) => Promise<void> | void;
}

interface SlotDraft {
  id: string;
  date: string;
  time: string;
}

function defaultFutureDate(daysAhead: number): string {
  const d = new Date(Date.now() + daysAhead * 86_400_000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createSlotDraft(daysAhead: number, time = "14:00"): SlotDraft {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: defaultFutureDate(daysAhead),
    time,
  };
}

export function OfferForm({ onCreated }: OfferFormProps) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [category, setCategory] = useState<OfferCategory>(OFFER_CATEGORIES[0]);
  const [level, setLevel] = useState<OfferLevel>(OFFER_LEVELS[0]);
  const [durationMinutes, setDurationMinutes] = useState<30 | 60>(60);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [slotDrafts, setSlotDrafts] = useState<SlotDraft[]>(() => [
    createSlotDraft(1, "14:00"),
    createSlotDraft(3, "16:00"),
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const addSlotRow = () => {
    if (slotDrafts.length >= 12) return;
    setSlotDrafts((prev) => [
      ...prev,
      createSlotDraft(prev.length + 2, "15:00"),
    ]);
  };

  const updateSlotRow = (id: string, field: "date" | "time", value: string) => {
    setSlotDrafts((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const removeSlotRow = (id: string) => {
    setSlotDrafts((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (title.trim().length < 3) {
      setErrorMsg("Enter a skill title (min 3 characters).");
      return;
    }
    if (summary.trim().length < 5) {
      setErrorMsg("Enter a concise session focus (min 5 characters).");
      return;
    }
    if (slotDrafts.length === 0) {
      setErrorMsg("Add at least one future time slot.");
      return;
    }

    const isoSlots: string[] = [];
    for (const draft of slotDrafts) {
      if (!draft.date || !draft.time) {
        setErrorMsg("Complete date and time for every slot.");
        return;
      }
      const parsed = new Date(`${draft.date}T${draft.time}:00`);
      if (Number.isNaN(parsed.getTime())) {
        setErrorMsg("Malformed slot date or time.");
        return;
      }
      if (parsed.getTime() <= Date.now()) {
        setErrorMsg("Every slot must be scheduled in the future.");
        return;
      }
      isoSlots.push(parsed.toISOString());
    }

    setSubmitting(true);
    try {
      const created = await api.createOffer({
        title: title.trim(),
        summary: summary.trim(),
        category,
        level,
        durationMinutes,
        creditCost,
        slots: isoSlots,
      });
      setTitle("");
      setSummary("");
      setSlotDrafts([createSlotDraft(1, "14:00"), createSlotDraft(3, "16:00")]);
      await onCreated(created);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to create offer");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      className="ss-panel"
      aria-label="Create new skill offer"
      onSubmit={(e) => void handleSubmit(e)}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "var(--space-3)",
          paddingBottom: "var(--space-4)",
          marginBottom: "var(--space-5)",
          borderBottom: "1px solid var(--rule-mid)",
          flexWrap: "wrap",
        }}
      >
        <h2 style={{ fontSize: "var(--text-xl)" }}>Publish Skill Offer</h2>
        <span className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--color-ink-muted)" }}>
          1–5 CR · 30/60 MIN
        </span>
      </div>

      {errorMsg && (
        <div
          className="ss-alert ss-alert--error"
          style={{ marginBottom: "var(--space-4)" }}
          role="alert"
        >
          <AlertCircle size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="ss-form-grid">
        <div className="ss-field ss-field--full">
          <label htmlFor="offer-title" className="ss-field__label">
            Skill Title
          </label>
          <input
            id="offer-title"
            className="ss-input"
            required
            maxLength={80}
            placeholder="e.g. TypeScript Strict Generics Clinic"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div className="ss-field">
          <label htmlFor="offer-category" className="ss-field__label">
            Category
          </label>
          <select
            id="offer-category"
            className="ss-select"
            value={category}
            onChange={(e) => setCategory(e.target.value as OfferCategory)}
            disabled={submitting}
          >
            {OFFER_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="ss-field">
          <label htmlFor="offer-level" className="ss-field__label">
            Proficiency Level
          </label>
          <select
            id="offer-level"
            className="ss-select"
            value={level}
            onChange={(e) => setLevel(e.target.value as OfferLevel)}
            disabled={submitting}
          >
            {OFFER_LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div className="ss-field">
          <label htmlFor="offer-duration" className="ss-field__label">
            Duration
          </label>
          <select
            id="offer-duration"
            className="ss-select"
            value={String(durationMinutes)}
            onChange={(e) => setDurationMinutes(Number(e.target.value) as 30 | 60)}
            disabled={submitting}
          >
            {OFFER_DURATIONS.map((d) => (
              <option key={d} value={String(d)}>
                {d} minutes
              </option>
            ))}
          </select>
        </div>

        <div className="ss-field">
          <label htmlFor="offer-cost" className="ss-field__label">
            Credit Cost (1–5)
          </label>
          <input
            id="offer-cost"
            type="number"
            min={1}
            max={5}
            step={1}
            required
            className="ss-input mono"
            value={creditCost}
            onChange={(e) => setCreditCost(Number(e.target.value))}
            disabled={submitting}
          />
        </div>

        <div className="ss-field ss-field--full">
          <label htmlFor="offer-summary" className="ss-field__label">
            Session Focus
          </label>
          <textarea
            id="offer-summary"
            className="ss-textarea"
            required
            maxLength={180}
            placeholder="Concise scope of the 30 or 60 minute session."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            disabled={submitting}
          />
        </div>

        {/* Future Slots Builder */}
        <div className="ss-field ss-field--full">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "var(--space-2)",
            }}
          >
            <span className="ss-field__label">
              Available Future Slots ({slotDrafts.length})
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={submitting || slotDrafts.length >= 12}
              onClick={addSlotRow}
            >
              <Plus size={13} aria-hidden="true" />
              <span>Add Slot</span>
            </Button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
            {slotDrafts.map((draft, idx) => (
              <div key={draft.id} className="ss-slot-builder-row">
                <input
                  type="date"
                  aria-label={`Slot ${idx + 1} date`}
                  className="ss-input mono"
                  value={draft.date}
                  onChange={(e) => updateSlotRow(draft.id, "date", e.target.value)}
                  disabled={submitting}
                  required
                />
                <input
                  type="time"
                  aria-label={`Slot ${idx + 1} start time`}
                  className="ss-input mono"
                  value={draft.time}
                  onChange={(e) => updateSlotRow(draft.id, "time", e.target.value)}
                  disabled={submitting}
                  required
                />
                <IconButton
                  label={`Remove slot ${idx + 1}`}
                  disabled={submitting || slotDrafts.length <= 1}
                  onClick={() => removeSlotRow(draft.id)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </IconButton>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: "var(--space-5)",
          paddingTop: "var(--space-4)",
          borderTop: "1px dashed var(--rule-mid)",
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <Button variant="primary" size="lg" type="submit" disabled={submitting}>
          {submitting ? "Publishing…" : "Publish Offer"}
        </Button>
      </div>
    </form>
  );
}
