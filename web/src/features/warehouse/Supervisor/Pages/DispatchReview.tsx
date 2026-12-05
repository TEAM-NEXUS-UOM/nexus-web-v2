import { WarehouseShell, Stat, DataTable, supervisorNav, sampleOrders } from "../../Shared/WarehouseShared";
import { warehousePickupRecords } from "../../Shared/WarehouseMockData";
export default function DispatchReview(){
    return(
     <WarehouseShell role="supervisor" nav={supervisorNav} title="Dispatch Review" subtitle="Review orders, quantities and dispatch readiness.">
        <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Allocations" value={String(sampleOrders.length)} detail="Dispatch allocations"/>
            <Stat label="Allocated item rows" value={String(sampleOrders.reduce((s,o)=>s+o.lines,0))} detail="Allocation item records"/>
                <Stat label="Scheduled pickups" value={String(warehousePickupRecords.length)} detail="Scheduled pickups"/>
                <Stat label="Statuses" value={String(new Set(sampleOrders.map(o=>o.rawStatus)).size)} detail="Distinct statuses"/>
        </div>
    <DataTable headers={["Order","Agency","Lines","Units","Pickup","Bay","Status"]} rows={sampleOrders.map(o=>[o.id,o.agency,o.lines,o.units,o.pickup,o.loadingBay,o.status])}/>

    </WarehouseShell>);}
