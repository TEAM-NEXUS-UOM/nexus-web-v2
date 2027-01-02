import { useState } from "react";
import type { ReceiveHandoverRequest } from "../../../../api/types";
import DeliveryDatePicker from "../../../agency/components/trip-create/DeliveryDatePicker";
import DepartureTimePicker from "../../../agency/components/trip-create/DepartureTimePicker";
import {
  isSlotPast,
  toDateKey,
} from "../../../agency/components/trip-create/tripDetailsRules";
import {
  label,
  outlineBtn,
  primaryBtn,
} from "../../../../shared/components/ui/styles";
import LoadingBayPicker from "./LoadingBayPicker";
import { LOADING_BAYS } from "../../constants";

interface Props {
  isSaving: boolean;
  onSubmit: (request: ReceiveHandoverRequest) => void;
  onCancel: () => void;
}

type Errors = Partial<Record<"date" | "time" | "bay", string>>;

function validate(date: string, time: string, bay: string): Errors {
  const errors: Errors = {};
  if (!date) errors.date = "Choose the pickup date.";
  else if (date < toDateKey(new Date())) errors.date = "The date is in the past.";
  if (!time) errors.time = "Choose the pickup time.";
  else if (date && isSlotPast(date, time, new Date()))
    errors.time = "Choose a later time.";
  if (!bay) errors.bay = "Choose a loading bay.";
  else if (!LOADING_BAYS.includes(bay)) errors.bay = "Choose one of the listed bays.";
  return errors;
}

/** Pickup date, time and loading bay for a received handover. */
function ReceiveHandoverForm({ isSaving, onSubmit, onCancel }: Props) {
  const [date, setDate] = useState(toDateKey(new Date()));
  const [time, setTime] = useState("");
  const [bay, setBay] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const errors = validate(date, time, bay);
  const shown = showErrors ? errors : {};

  return (
    <form
      className="mt-3 flex flex-col gap-4 rounded-2xl bg-subtle p-4"
      onSubmit={(e) => {
        e.preventDefault();
        setShowErrors(true);
        if (Object.keys(errors).length > 0) return;
        onSubmit({
          scheduledDate: date,
          // Local date and time sent with the browser's time zone offset.
          pickupScheduledAt: new Date(`${date}T${time}:00`).toISOString(),
          loadingBay: bay,
        });
      }}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <span className={label}>Pickup date</span>
          <DeliveryDatePicker value={date} onChange={setDate} hasError={!!shown.date} />
          {shown.date && <span className="text-xs text-bad">{shown.date}</span>}
        </div>
        <div className="flex flex-col gap-1.5">
          <span className={label}>Pickup time</span>
          <DepartureTimePicker
            date={date}
            value={time}
            onChange={setTime}
            hasError={!!shown.time}
          />
          {shown.time && <span className="text-xs text-bad">{shown.time}</span>}
        </div>
        <div className="flex flex-col gap-1.5">
          <span className={label}>Loading bay</span>
          <LoadingBayPicker value={bay} onChange={setBay} hasError={!!shown.bay} />
          {shown.bay && <span className="text-xs text-bad">{shown.bay}</span>}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className={outlineBtn} onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className={primaryBtn} disabled={isSaving}>
          {isSaving ? "Receiving…" : "Receive and schedule pickup"}
        </button>
      </div>
    </form>
  );
}

export default ReceiveHandoverForm;
