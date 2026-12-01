import { useState } from "react";
import { WarehouseShell, DataTable, adminNav, sampleOrders } from "../../Shared/WarehouseShared";
import { warehouseUsers, warehouseActiveVehicles, warehouseActiveDrivers, warehousePickupRecords } from "../../Shared/WarehouseMockData";
export default function PickupScheduling(){
 const supervisors=warehouseUsers.filter(u=>u.role==="WAREHOUSE_SUPERVISOR");
 const [order,setOrder]=useState(sampleOrders[0]?.id??""); const [supervisorId,setSupervisorId]=useState(supervisors[0]?.userId??"");
 const [vehicleId,setVehicleId]=useState(warehouseActiveVehicles[0]?.vehicleId??""); const [driverId,setDriverId]=useState(warehouseActiveDrivers[0]?.driverId??"");
 const [pickup,setPickup]=useState(sampleOrders[0]?.pickup?.slice(0,16)??""); const [bay,setBay]=useState("B1");
 const [bayOptions,setBayOptions]=useState(["B1","B2","B3","B4"]); const [newBay,setNewBay]=useState("");
 const [schedules,setSchedules]=useState(warehousePickupRecords.map(r=>({...r,supervisor:"Not assigned",vehicle:"Not assigned",driver:"Not assigned"})));
 const [message,setMessage]=useState("");
 const addBay=()=>{const v=newBay.trim();if(v&&!bayOptions.includes(v)){setBayOptions(old=>[...old,v]);setBay(v);setNewBay("");}};
 const addSchedule=()=>{const selected=sampleOrders.find(o=>o.id===order); if(!selected||!supervisorId||!vehicleId||!driverId||!pickup){setMessage("Please complete all scheduling fields.");
return;}
 const sup=supervisors.find(u=>u.userId===supervisorId);
 const vehicle=warehouseActiveVehicles.find(v=>v.vehicleId===vehicleId);
 const driver=warehouseActiveDrivers.find(d=>d.driverId===driverId);
 setSchedules(old=>[...old,{order:selected.id,agency:selected.agency,pickup,bay,status:"Scheduled",supervisor:sup?.fullName??"",vehicle:vehicle?.regNo??"",driver:driver?.fullName??""}]);
 setMessage("Pickup schedule added successfully.");};
return <WarehouseShell role="admin" nav={adminNav} title="Pickup Scheduling" subtitle="Assign a supervisor, vehicle and driver, then confirm a pickup date and loading bay.">
    <section className="mb-5 rounded-xl border bg-white p-5">
        <h2 className="mb-4 font-semibold">Create Pickup Schedule</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <label className="text-sm">Order<select className="mt-1 w-full rounded-lg border p-2" value={order} onChange={e=>setOrder(e.target.value)}>{sampleOrders.map(o=><option key={o.id} value={o.id}>{o.id} — {o.agency}</option>)}</select></label>
            <label className="text-sm">Warehouse Supervisor<select className="mt-1 w-full rounded-lg border p-2" value={supervisorId} onChange={e=>setSupervisorId(e.target.value)}>{supervisors.map(u=><option key={u.userId} value={u.userId}>{u.fullName}</option>)}</select></label>
            <label className="text-sm">Vehicle<select className="mt-1 w-full rounded-lg border p-2" value={vehicleId} onChange={e=>setVehicleId(e.target.value)}>{warehouseActiveVehicles.map(v=><option key={v.vehicleId} value={v.vehicleId}>{v.regNo} · {v.vehicleType} · {v.capacityKg} kg</option>)}</select></label>
            <label className="text-sm">Driver<select className="mt-1 w-full rounded-lg border p-2" value={driverId} onChange={e=>setDriverId(e.target.value)}>{warehouseActiveDrivers.map(d=><option key={d.driverId} value={d.driverId}>{d.fullName}</option>)}</select></label>
            <label className="text-sm">Pickup date & time<input type="datetime-local" className="mt-1 w-full rounded-lg border p-2" value={pickup} onChange={e=>setPickup(e.target.value)}/></label><label className="text-sm">Loading bay<select className="mt-1 w-full rounded-lg border p-2" value={bay} onChange={e=>setBay(e.target.value)}>{bayOptions.map(b=><option key={b}>{b}</option>)}</select></label>
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-2">
            <label className="text-sm">Add loading bay option<input className="mt-1 rounded-lg border p-2" value={newBay} onChange={e=>setNewBay(e.target.value)} placeholder="e.g. B5"/></label>
            <button type="button" onClick={addBay} className="rounded-lg border px-4 py-2 text-sm">Add option</button>
            <button type="button" onClick={addSchedule} className="rounded-lg bg-cyan-700 px-4 py-2 text-sm font-medium text-white">Confirm Schedule</button>
        </div>
        {message&&<p className="mt-3 text-sm text-cyan-700">{message}</p>}
    </section>
    <DataTable headers={["Order","Agency","Pickup","Bay","Supervisor","Vehicle","Driver","Status"]} rows={schedules.map(r=>[r.order,r.agency,r.pickup,r.bay,r.supervisor,r.vehicle,r.driver,r.status])}/>

</WarehouseShell>;}