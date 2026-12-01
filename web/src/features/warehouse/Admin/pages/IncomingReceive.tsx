import { WarehouseShell, DataTable, adminNav } from "../../Shared/WarehouseShared";
import { warehouseReceivingRecords } from "../../Shared/WarehouseMockData";
export default function IncomingReceive(){
return <WarehouseShell role="admin" nav={adminNav} title="Incoming / Receive" subtitle="Review manufacturer handovers and confirm goods received.">
    <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-slate-500">Incoming handovers</p>
            <p className="mt-1 text-2xl font-bold">{warehouseReceivingRecords.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-slate-500">Awaiting receipt</p>
            <p className="mt-1 text-2xl font-bold">{warehouseReceivingRecords.filter(r=>r.status!=="Received").length}</p>
        </div>
        <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-slate-500">Received</p>
            <p className="mt-1 text-2xl font-bold">{warehouseReceivingRecords.filter(r=>r.status==="Received").length}</p>
        </div>
    </div>
    <DataTable headers={["Handover Ref","Source","Items","Total Quantity","Date","Status"]} rows={warehouseReceivingRecords.map((r:any)=>[r.id,r.source,r.itemCount,r.quantity,new Date(r.date).toLocaleDateString(),r.status])}/>

</WarehouseShell>}
