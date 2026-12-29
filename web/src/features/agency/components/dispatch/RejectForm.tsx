import { useState } from "react";
import { label, outlineBtn, primaryBtn } from "../trip-create/ui";

const MAX_REASON_LENGTH = 1000;

interface Props {
  isSaving: boolean;
  onSubmit: (reason: string) => void;
  onCancel: () => void;
}

/** Asks the agency manager why a dispatch is rejected. */

function RejectForm({ isSaving, onSubmit, onCancel }: Props) {
  const [reason, setReason] = useState("");
  const [hasError, setHasError] = useState(false);

  return (
    <form
      action=""
      className="col-span-2 mt-2 flex flex-col gap-3 rounded-2xl bg-subtle p-4 md:col-span-4"
      onSubmit={(e) => {
        e.preventDefault();

        if (reason.trim() === "") {
          setHasError(true);
          return;
        }

        onSubmit(reason.trim());
      }}
    >
      <label className="flex flex-col gap-1.5">
        <span className={label}>Reason for rejecting</span>

        <textarea
          rows={3}
          maxLength={MAX_REASON_LENGTH}
          value={reason}
          aria-invalid={hasError}
          onChange={(e) => {
            setReason(e.target.value);
            setHasError(false);
          }}
          className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-4 ${
            hasError
              ? "border-bad focus:ring-bad/15"
              : "border-line-strong focus:border-brand focus:ring-brand/15"
          }`}
        />

        {hasError && <span className="text-xs text-bad">Enter a reason</span>}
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
