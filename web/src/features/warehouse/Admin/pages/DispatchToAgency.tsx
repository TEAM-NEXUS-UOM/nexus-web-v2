import { WarehouseShell, DataTable, adminNav, sampleOrders } from "../../Shared/WarehouseShared";
export default function DispatchToAgency()
{return <WarehouseShell role="admin" nav={adminNav} title="Dispatch to Agency" subtitle="Dispatch allocations, agency references, scheduled dates and status.">
    <DataTable headers={["Order ID","Agency","Allocated lines","Units","Scheduled Pickup","Loading Bay","Status"]} rows={sampleOrders.map(o=>[o.id,o.agency,o.lines,o.units,o.pickup,o.loadingBay,o.status])}/>

    </WarehouseShell>}
