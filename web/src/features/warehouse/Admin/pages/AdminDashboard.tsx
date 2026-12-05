import { WarehouseShell, Stat, DataTable, adminNav, sampleOrders, sampleStock } from "../../Shared/WarehouseShared";
import { warehouseReceivingRecords, warehouseLowStock } from "../../Shared/WarehouseMockData";
export default function AdminDashboard(){const pending=sampleOrders.filter(o=>["Pending","Rejected"].includes(o.status)).length;
return <WarehouseShell role="admin" nav={adminNav} title="Dashboard" subtitle="Warehouse operations overview.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Pending orders" value={String(pending)} detail="Pending and rejected orders"/>
            <Stat label="Inventory items" value={String(sampleStock.length)} detail="Inventory records"/>
            <Stat label="Receiving records" value={String(warehouseReceivingRecords.length)} detail="Incoming handovers"/>
            <Stat label="Dispatch allocations" value={String(sampleOrders.length)} detail="Dispatch allocations"/>
            <Stat label="Low stock items" value={String(warehouseLowStock.length)} detail="Calculated from inventory"/>
        </div>
        <div className="mt-6">
            <h2 className="mb-3 font-semibold">Dispatch allocation overview</h2>
            <DataTable headers={["Order ID","Agency","Lines","Allocated units","Scheduled","Status"]} rows={sampleOrders.map(o=>[o.id,o.agency,o.lines,o.units,o.pickup,o.status])}/>
        </div>
    </WarehouseShell>;}
