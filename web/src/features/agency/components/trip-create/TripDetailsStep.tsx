import { useState, type Dispatch } from "react";
import { Link } from "react-router-dom";
import { type AllocationDetail } from "../../../../shared/types/tripPlanning.types";
import { formatKg, formatUnits } from "../../utils/format";
import SelectedAllocationCard from "./SelectedAllocationCard";
import {
  type TripCreateAction,
  type TripCreateState,
  type TripDetails,
} from "./tripCreateState";
import { card, input, label, outlineBtn, primaryBtn } from "./ui";
import TruckLoader from "../../../../shared/components/TruckLoader";
import DeliveryDatePicker from "./DeliveryDatePicker";
import DepartureTimePicker from "./DepartureTimePicker";
import AreaPicker from "./AreaPicker";
import {
  TRIP_NAME_MAX,
  splitAreas,
  validateTripDetails,
} from "./tripDetailsRules";

interface Props {
  state: TripCreateState;
  dispatch: Dispatch<TripCreateAction>;
  readyAllocations: AllocationDetail[];
  allocationsLoading: boolean;
  selected: AllocationDetail[];
  totalQty: number;
  totalKg: number;
  onCancel: () => void;
}

const errorText = "mt-1 text-xs text-bad";

function TripDetailsStep({
  state,
  dispatch,
  readyAllocations,
  allocationsLoading,
  selected,
  totalQty,
  totalKg,
  onCancel,
}: Props) {
  const { details } = state;
  // Errors show after the first "Continue" so the form doesn't start out red.
  const [showErrors, setShowErrors] = useState(false);
  const errors = validateTripDetails(details, selected);
  const visibleErrors = showErrors ? errors : {};
  const isValid = Object.keys(errors).length === 0;

  const set = (field: keyof TripDetails, value: string) =>
    dispatch({ type: "SET_DETAIL", field, value });

  // With areas chosen, only allocations in those areas are listed.
  const areas = splitAreas(details.area);
  const listed =
    areas.length === 0
      ? readyAllocations
      : readyAllocations.filter(
          (d) =>
            areas.includes(d.outlet.city) ||
            state.allocationIds.includes(d.allocation.outletAllocationId),
        );

  const errorCount = Object.keys(visibleErrors).length;

  const goNext = () => {
    setShowErrors(true);
    if (isValid) {
      dispatch({ type: "GO_TO_STEP", step: "RESOURCES" });
      return;
    }
    // Bring the first problem into view; it may be above the button.
    const firstField = Object.keys(errors)[0];
    document
      .querySelector(`[data-field="${firstField}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <h2 className="mb-4 text-base font-bold text-ink md:text-lg">
            Delivery details
          </h2>

          <div className="flex flex-col gap-5">
            <label className="flex flex-col gap-1.5" data-field="tripName">
              <span className={label}>Trip name</span>
              <input
                type="text"
                className={`${input} ${visibleErrors.tripName ? "border-bad" : ""}`}
                placeholder="e.g. Colombo South run"
                maxLength={TRIP_NAME_MAX}
                value={details.tripName}
                onChange={(e) => set("tripName", e.target.value)}
                aria-invalid={!!visibleErrors.tripName}
              />
              {visibleErrors.tripName && (
                <span className={errorText}>{visibleErrors.tripName}</span>
              )}
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5" data-field="date">
                <span className={label}>Delivery date</span>
                <DeliveryDatePicker
                  value={details.date}
                  onChange={(date) => set("date", date)}
                  hasError={!!visibleErrors.date}
                />
                {visibleErrors.date && (
                  <span className={errorText}>{visibleErrors.date}</span>
                )}
              </div>

              <div className="flex flex-col gap-1.5" data-field="time">
                <span className={label}>Departure time</span>
                <DepartureTimePicker
                  date={details.date}
                  value={details.time}
                  onChange={(time) => set("time", time)}
                  hasError={!!visibleErrors.time}
                />
                {visibleErrors.time && (
                  <span className={errorText}>{visibleErrors.time}</span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5" data-field="area">
              <span className={label}>Operational areas</span>
              <AreaPicker
                value={details.area}
                onChange={(area) => set("area", area)}
                hasError={!!visibleErrors.area}
              />
              {visibleErrors.area && (
                <span className={errorText}>{visibleErrors.area}</span>
              )}
            </div>
          </div>

          <fieldset className="mt-5" data-field="allocations">
            <legend className={label}>Stock allocation</legend>
            <p className="mt-1 text-xs text-ink-3">
              Choose the ready allocations to deliver on this trip
              {areas.length > 0 ? " (showing the chosen areas)" : ""}.
            </p>

            <div className="mt-3 flex flex-col gap-2">
              {allocationsLoading && (
                <TruckLoader size="sm" label="Loading allocations…" />
              )}
              {!allocationsLoading && readyAllocations.length === 0 && (
                <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-line-strong bg-subtle p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      No allocations ready yet
                    </p>
                    <p className="mt-0.5 text-xs text-ink-3">
                      Allocate received stock to outlets in Inventory, then
                      come back to plan the trip.
                    </p>
                  </div>
                  <Link
                    to="/agency/inventory"
                    className="shrink-0 rounded-full bg-brand px-4 py-2 text-center text-xs font-semibold text-white hover:bg-brand-strong"
                  >
                    Go to Inventory
                  </Link>
                </div>
              )}
              {readyAllocations.length > 0 && listed.length === 0 && (
                <p className="text-xs text-ink-3">
                  No ready allocations in the chosen areas. Change the areas
                  or allocate stock to outlets there.
                </p>
              )}
              {visibleErrors.allocations && (
                <p className={errorText}>{visibleErrors.allocations}</p>
              )}
              {listed.map((d) => {
                const id = d.allocation.outletAllocationId;
                const checked = state.allocationIds.includes(id);
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 ${
                      checked
                        ? "border-brand bg-brand-soft"
                        : "border-line bg-surface hover:bg-subtle"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-brand"
                      checked={checked}
                      onChange={() =>
                        dispatch({ type: "TOGGLE_ALLOCATION", id })
                      }
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">
                        {d.outlet.name}
                      </p>
                      <p className="text-xs text-ink-3">
                        {d.outlet.city} • {formatUnits(d.totalQty)} •{" "}
                        {formatKg(d.totalWeightKg)} kg
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>

        <SelectedAllocationCard
          selected={selected}
          totalQty={totalQty}
          totalKg={totalKg}
        />
      </div>

      {errorCount > 0 && (
        <p
          role="alert"
          className="rounded-2xl bg-bad-bg px-4 py-3 text-sm text-bad sm:text-right"
        >
          {errorCount === 1
            ? Object.values(visibleErrors)[0]
            : `Fix ${errorCount} items above to continue.`}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" className={outlineBtn} onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className={primaryBtn}
          onClick={goNext}
        >
          Continue to resources
        </button>
      </div>
    </div>
  );
}

export default TripDetailsStep;
