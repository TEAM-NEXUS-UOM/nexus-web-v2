import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getWarehouseHandovers,
  receiveHandover,
} from "../../services/handoverReceiptApi";
import type {
  HandoverItemResponse,
  HandoverResponse,
  ReceiveHandoverRequest,
} from "../../../../api/types";
import TruckLoader from "../../../../shared/components/TruckLoader";
import {
  card,
  cardTitle,
  emptyBox,
  errorBox,
  errorText,
  pill,
  primaryBtn,
  successBox,
} from "../../../../shared/components/ui/styles";
import { AdminShell } from "../components/AdminWorkspace";
import ReceiveHandoverForm from "../components/ReceiveHandoverForm";

const HANDOVERS_KEY = ["warehouse", "handovers"];

const formatDateTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "–";

/** Handover items grouped by agency, so each agency's goods are listed together. */
function byAgency(items: HandoverItemResponse[]) {
  const groups = new Map<string, HandoverItemResponse[]>();
  items.forEach((item) => {
    const key = item.agencyName ?? "Agency";
    groups.set(key, [...(groups.get(key) ?? []), item]);
  });
  return [...groups.entries()];
}

function HandoverItems({ handover }: { handover: HandoverResponse }) {
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      {byAgency(handover.items ?? []).map(([agency, items]) => (
        <div key={agency} className="rounded-xl border border-line px-3 py-2">
          <p className="text-sm font-semibold text-ink">{agency}</p>
          <p className="mt-0.5 text-xs text-ink-3">
            {items.map((i) => `${i.productName} × ${i.quantity}`).join(" • ")}
          </p>
        </div>
      ))}
    </div>
  );
}

/** Warehouse admin: receive shipments sent by the manufacturer and plan the agency pickup. */
export function IncomingShipmentsPage() {
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const waiting = useQuery({
    queryKey: [...HANDOVERS_KEY, "SENT"],
    queryFn: () => getWarehouseHandovers("SENT"),
  });
  const received = useQuery({
    queryKey: [...HANDOVERS_KEY, "RECEIVED"],
    queryFn: () => getWarehouseHandovers("RECEIVED"),
  });

  const receive = useMutation({
    mutationFn: ({ id, request }: { id: string; request: ReceiveHandoverRequest }) =>
      receiveHandover(id, request),
    onSuccess: (response) => {
      const count = response.allocationIds?.length ?? 0;
      setResult(
        `${response.handover?.handoverReference ?? "Handover"} received. ` +
          `${count} pickup allocation${count === 1 ? "" : "s"} sent to the agenc${count === 1 ? "y" : "ies"} for review.`,
      );
      setOpenId(null);
      queryClient.invalidateQueries({ queryKey: HANDOVERS_KEY });
    },
  });

  const waitingList = waiting.data ?? [];
  const receivedList = received.data ?? [];

  return (
    <AdminShell
      title="Incoming shipments"
      subtitle="Receive goods sent by the manufacturer and schedule the agency pickup."
    >
      <div className="flex flex-col gap-4 md:gap-5">
        {result && (
          <p role="status" className={successBox}>
            {result}
          </p>
        )}
        {receive.isError && (
          <p role="alert" className={errorBox}>
            {errorText(receive.error, "Could not receive the shipment.")}
          </p>
        )}

        <section className={card}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className={cardTitle}>Waiting to be received</h2>
            <span className={`${pill} bg-warn-bg text-warn`}>
              {waitingList.length} waiting
            </span>
          </div>

          {waiting.isLoading && <TruckLoader size="sm" label="Loading shipments…" />}
          {waiting.isError && (
            <p className={errorBox}>
              {errorText(waiting.error, "Could not load shipments.")}
            </p>
          )}
          {!waiting.isLoading && !waiting.isError && waitingList.length === 0 && (
            <p className={emptyBox}>No shipments are waiting. New ones appear here when the manufacturer sends them.</p>
          )}

          <div className="flex flex-col gap-3">
            {waitingList.map((handover) => {
              const id = handover.handoverId ?? "";
              return (
                <article key={id} className="rounded-2xl border border-line p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {handover.handoverReference}
                      </p>
                      <p className="text-xs text-ink-3">
                        Sent {formatDateTime(handover.sentAt)}
                      </p>
                    </div>
                    {openId !== id && (
                      <button
                        type="button"
                        className={primaryBtn}
                        onClick={() => {
                          setResult(null);
                          setOpenId(id);
                        }}
                      >
                        Receive
                      </button>
                    )}
                  </div>

                  <HandoverItems handover={handover} />

                  {openId === id && (
                    <ReceiveHandoverForm
                      isSaving={receive.isPending}
                      onCancel={() => setOpenId(null)}
                      onSubmit={(request) => receive.mutate({ id, request })}
                    />
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section className={card}>
          <h2 className={`${cardTitle} mb-4`}>Received</h2>
          {received.isLoading && <TruckLoader size="sm" label="Loading…" />}
          {!received.isLoading && receivedList.length === 0 && (
            <p className={emptyBox}>Nothing received yet.</p>
          )}
          <div className="flex flex-col divide-y divide-line">
            {receivedList.map((handover) => (
              <div
                key={handover.handoverId}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <span className="text-sm font-semibold text-ink">
                  {handover.handoverReference}
                </span>
                <span className="text-xs text-ink-3">
                  Received {formatDateTime(handover.receivedAt)}
                </span>
                <span className={`${pill} bg-ok-bg text-ok`}>Received</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
