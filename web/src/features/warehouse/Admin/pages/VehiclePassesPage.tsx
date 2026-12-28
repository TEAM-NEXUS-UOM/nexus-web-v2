import { useCallback, useEffect, useState } from "react";
import { ActionButton, AdminShell, Card, Feedback, StatusTag } from "../components/AdminWorkspace";
import { getVehiclePasses, issueVehiclePass, rejectVehiclePass, type VehiclePassRecord } from "../../services/vehiclePassApi";

export function VehiclePassesPage() {
  const [passes, setPasses] = useState<VehiclePassRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<VehiclePassRecord | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try { setPasses(await getVehiclePasses()); setError(false); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Unable to load vehicle passes."); setError(true); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const reject = async (passId: string) => {
    const reason = window.prompt("Enter the reason for rejecting this vehicle pass:");
    if (reason === null) return;
    if (!reason.trim()) {
      setMessage("A rejection reason is required.");
      setError(true);
      return;
    }
    setBusyId(passId); setMessage("");
    try {
      await rejectVehiclePass(passId, reason.trim());
      setMessage("Vehicle pass rejected. Rejection reason saved; no QR pass was issued.");
      setError(false);
      await refresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Unable to reject vehicle pass."); setError(true); }
    finally { setBusyId(null); }
  };

  const issue = async (passId: string) => {
    setBusyId(passId); setMessage("");
    try {
      const issued = await issueVehiclePass(passId);
      setSelected(issued);
      setMessage(`${issued.passNumber} issued successfully. QR code generated for the Warehouse Supervisor.`);
      setError(false);
      await refresh();
      setSelected(issued);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Unable to issue vehicle pass."); setError(true); }
    finally { setBusyId(null); }
  };

  return <AdminShell title="Vehicle passes" subtitle="Issue a pass for an agency shipment trip. A secure QR code is generated for the Warehouse Supervisor.">
    <Card title="Pass requests" description="Review the shipment trip, agency, assigned vehicle and driver before issuing the pass.">
      {message && <Feedback message={message} error={error} />}
      {loading ? <p className="py-5 text-sm text-slate-500">Loading vehicle pass requests…</p> : passes.length === 0 ? <p className="py-5 text-sm text-slate-500">No vehicle pass requests are available.</p> :
        <div className="space-y-3">{passes.map(pass => <div key={pass.passId} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
          <div className="min-w-0 flex-1"><div className="font-semibold text-slate-900">{pass.passNumber}</div><div className="mt-1 text-xs text-slate-500">Agency: {pass.agencyId} · Trip: {pass.shipmentTripId}</div><div className="mt-1 text-sm text-slate-700">Vehicle: {pass.vehicleRegistration} · Driver: {pass.driverName} ({pass.driverContact})</div><div className="mt-1 text-xs text-slate-500">Valid on: {pass.validOn}</div></div>
          <div className="flex items-center gap-3"><StatusTag status={pass.status} />{pass.status === "REQUESTED" && <><ActionButton onClick={() => void issue(pass.passId)}>{busyId === pass.passId ? "Processing…" : "Approve & issue"}</ActionButton><ActionButton onClick={() => void reject(pass.passId)}>{busyId === pass.passId ? "Processing…" : "Reject"}</ActionButton></>}</div>
          {pass.status === "REJECTED" && pass.rejectionReason && <div className="w-full text-sm text-rose-700">Rejection reason: {pass.rejectionReason}</div>}
        </div>)}</div>}
    </Card>
    {selected?.qrCodeDataUri && <div className="mt-5"><Card title="Vehicle pass issued" description="Share this QR code with the Warehouse Supervisor. It contains a random pass token, not the driver's personal details.">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start"><img src={selected.qrCodeDataUri} alt={`QR code for ${selected.passNumber}`} className="h-56 w-56 rounded-lg border border-slate-200 p-2" /><div className="space-y-2 text-sm"><div><span className="font-semibold">Pass number:</span> {selected.passNumber}</div><div><span className="font-semibold">Agency ID:</span> {selected.agencyId}</div><div><span className="font-semibold">Vehicle ID:</span> {selected.vehicleId}</div><div><span className="font-semibold">Registration:</span> {selected.vehicleRegistration}</div><div><span className="font-semibold">Driver ID:</span> {selected.driverId}</div><div><span className="font-semibold">Driver:</span> {selected.driverName}</div><div><span className="font-semibold">Contact:</span> {selected.driverContact}</div><div><span className="font-semibold">Pickup date:</span> {selected.validOn}</div></div></div>
    </Card></div>}
  </AdminShell>;
}
