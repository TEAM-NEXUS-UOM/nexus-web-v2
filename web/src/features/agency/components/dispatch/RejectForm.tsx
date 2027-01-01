import { useState } from "react";
import { label, outlineBtn, primaryBtn } from "../trip-create/ui";

const OTHER = "Other";
const REASONS = [
  "Wrong products",
  "Wrong quantity",
  "Pickup time not suitable",
  "No vehicle or driver available",
  "Not enough storage space",
  OTHER,
];

const MIN_OTHER_LENGTH = 10;
const MAX_DETAILS_LENGTH = 500;

interface Props {
  isSaving: boolean;
  onSubmit: (reason: string) => void;
  onCancel: () => void;
}

/** Asks the agency manager why a dispatch is rejected. */
function RejectForm({ isSaving, onSubmit, onCancel }: Props) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const text = details.trim();
  const reasonMissing = reason === "";
  const detailsMissing = reason === OTHER && text.length < MIN_OTHER_LENGTH;
  const detailsError = showErrors && detailsMissing;

  return (
    <form
      className="col-span-full mt-2 flex flex-col gap-4 rounded-2xl bg-subtle p-4"
      onSubmit={(e) => {
        e.preventDefault();

        if (reasonMissing || detailsMissing) {
          setShowErrors(true);
          return;
        }

        onSubmit(text ? `${reason}: ${text}` : reason);
      }}
    >
      <div className="flex flex-col gap-2">
        <span className={label}>Why are you rejecting this dispatch?</span>
        <div className="flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={reason === r}
              onClick={() => setReason(r)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold ${
                reason === r
                  ? "border-brand bg-brand text-white"
                  : "border-line-strong bg-surface text-ink-2 hover:text-ink"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        {showErrors && reasonMissing && (
          <span className="text-xs text-bad">Choose a reason</span>
        )}
      </div>

      <label className="flex flex-col gap-1.5">
        <span className={label}>
          {reason === OTHER ? "Details" : "Details (optional)"}
        </span>
        <textarea
          rows={3}
          maxLength={MAX_DETAILS_LENGTH}
          value={details}
          aria-invalid={detailsError}
          onChange={(e) => setDetails(e.target.value)}
          className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-4 ${
            detailsError
              ? "border-bad focus:ring-bad/15"
              : "border-line-strong focus:border-brand focus:ring-brand/15"
          }`}
        />
        {detailsError && (
          <span className="text-xs text-bad">
            Enter at least {MIN_OTHER_LENGTH} characters
          </span>
        )}
      </label>

      <div className="flex justify-end gap-2">
        <button type="button" className={outlineBtn} onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className={primaryBtn} disabled={isSaving}>
          {isSaving ? "Rejecting..." : "Reject dispatch"}
        </button>
      </div>
    </form>
  );
}

export default RejectForm;
