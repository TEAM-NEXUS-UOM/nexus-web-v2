import { WarehouseShell, DataTable, supervisorNav, sampleOrders } from "../../Shared/WarehouseShared";
export default function PackingLoading(){
    return(
     <WarehouseShell role="supervisor" nav={supervisorNav} title="Packing & Loading" subtitle="Review allocation quantities, pickup schedule, loading bay and status.">
        <DataTable headers={["Order","Agency","Allocated lines","Units","Pickup","Bay","Status"]} rows={sampleOrders.map(o=>[o.id,o.agency,o.lines,o.units,o.pickup,o.loadingBay,o.status])}/>
            <p className="mt-4 rounded-lg border bg-white p-4 text-sm text-slate-600"></p>
</WarehouseShell>);}
