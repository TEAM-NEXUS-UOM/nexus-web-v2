import { WarehouseShell, DataTable, supervisorNav, sampleStock, sampleOrders } from "../../Shared/WarehouseShared";
import { warehouseOrderProductNames } from "../../Shared/WarehouseMockData";
export default function StockPicking(){
    return(
    <WarehouseShell role="supervisor" nav={supervisorNav} title="Stock Picking" subtitle="Review available stock and allocation quantities for assigned orders.">
        <h2 className="mb-2 font-semibold">Available inventory</h2>
        <DataTable headers={["Product","On Hand","Reserved","Available","Status"]} rows={sampleStock.map(s=>[s.product,s.qty,s.allocated,s.available,s.status])}/>
        <h2 className="mt-6 mb-2 font-semibold">Allocated items per dispatch</h2>
        <DataTable headers={["Order","Agency","Allocated item refs","Pickup","Status"]} rows={sampleOrders.map(o=>[o.id,o.agency,warehouseOrderProductNames(o.allocationId).join("; ")||"No item details",o.pickup,o.status])}/>

</WarehouseShell>);}
