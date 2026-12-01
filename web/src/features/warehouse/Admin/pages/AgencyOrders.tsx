import { WarehouseShell, DataTable, adminNav, sampleOrders } from "../../Shared/WarehouseShared";
import { warehouseRetailOrders, warehouseRetailOrderItems, warehouseRetailOutlets, warehouseAgencies } from "../../Shared/WarehouseMockData";
export default function AgencyOrders(){const retailRows=warehouseRetailOrders.map((o:any)=>{const agency=warehouseAgencies.find(a=>String(a.agencyId)===String(o.agencyId));
    const outlet=warehouseRetailOutlets.find(x=>x.outletId===o.outletId);
    const items=warehouseRetailOrderItems.filter(i=>i.retailOrderId===o.retailOrderId);
    return [o.orderCode,agency?.name??o.agencyId,outlet?.name??o.outletId,items.length,items.reduce((s,i)=>s+i.quantity,0),o.orderedAt,o.status]});
    return <WarehouseShell role="admin" nav={adminNav} title="Agency Orders" subtitle="Review agency orders and warehouse dispatch allocations.">
        <h2 className="mb-2 font-semibold">Warehouse dispatch allocations</h2>
        <DataTable headers={["Order ID","Agency","Lines","Units","Scheduled","Status"]} rows={sampleOrders.map((o:any)=>[o.id,o.agency,o.lines,o.units,o.pickup,o.status])}/>
            <h2 className="mt-6 mb-2 font-semibold">Retail orders in available records</h2>
            <DataTable headers={["Order","Agency","Outlet","Lines","Units","Order Date","Status"]} rows={retailRows}/>
    </WarehouseShell>}
