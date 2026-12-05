import { WarehouseShell, DataTable, supervisorNav } from "../../Shared/WarehouseShared";
import { warehousePickupRecords, warehouseActiveVehicles, warehouseActiveDrivers } from "../../Shared/WarehouseMockData";
export default function VehicleArrivalPickup(){
    return(
     <WarehouseShell role="supervisor" nav={supervisorNav} title="Vehicle Arrival & Pickup" subtitle="Scheduled allocations and vehicle/driver options come from available records.">
        <div className="mb-4 rounded-lg border bg-white p-4 text-sm">
            <p><b>Active vehicles:</b> {warehouseActiveVehicles.map(v=>`${v.regNo} (${v.capacityKg}kg)`).join(", ")||"None"}</p>
            <p className="mt-1"><b>Available drivers:</b> {warehouseActiveDrivers.map(d=>d.fullName).join(", ")||"None"}</p>
        </div>
        <DataTable headers={["Order","Agency","Scheduled Pickup","Bay","Status"]} rows={warehousePickupRecords.map(r=>[r.order,r.agency,r.pickup,r.bay,r.status])}/>

    </WarehouseShell>);}
