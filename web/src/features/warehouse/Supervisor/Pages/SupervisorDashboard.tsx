import { WarehouseShell, Stat, DataTable, supervisorNav, sampleOrders } from "../../Shared/WarehouseShared";
import { warehouseToday, warehousePickupRecords } from "../../Shared/WarehouseMockData";
export default function SupervisorDashboard(){const today=warehousePickupRecords.filter(p=>p.pickup.slice(0,10)===warehouseToday);
    return(
     <WarehouseShell role="supervisor" nav={supervisorNav} title="Dashboard" subtitle="Your warehouse work overview.">
        <div className="mb-4 rounded-lg border bg-white p-3 text-sm text-slate-600">Review the orders and pickup schedule for today.</div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Dispatch allocations" value={String(sampleOrders.length)} detail="Dispatch allocations"/>
            <Stat label="Picking queue" value={String(sampleOrders.filter(o=>["Pending","Accepted"].includes(o.status)).length)} detail="Based on allocation statuses"/>
            <Stat label="Loading bay records" value={String(sampleOrders.filter(o=>o.loadingBay).length)} detail="Allocation loading bay field"/>
            <Stat label="Today's scheduled" value={String(today.length)} detail="Matches current date"/>
        </div>
        <div className="mt-6">
            <h2 className="mb-3 font-semibold">Dispatch allocations</h2>
            <DataTable headers={["Order","Agency","Lines","Units","Pickup","Status"]} rows={sampleOrders.map(o=>[o.id,o.agency,o.lines,o.units,o.pickup,o.status])}/>
        </div>
    </WarehouseShell>);}
