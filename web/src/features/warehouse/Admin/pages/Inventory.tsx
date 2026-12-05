import { WarehouseShell, DataTable, adminNav, sampleStock } from "../../Shared/WarehouseShared";
export default function Inventory()
{return <WarehouseShell role="admin" nav={adminNav} title="Inventory" subtitle="View current stock balances, reserved quantities and reorder thresholds.">
    <DataTable headers={["Product Code","Product","On Hand","Reserved","Available","Reorder Level","Status"]} rows={sampleStock.map(s=>[s.sku,s.product,s.qty,s.allocated,s.available,s.reorderLevel,s.status])}/>

</WarehouseShell>}
