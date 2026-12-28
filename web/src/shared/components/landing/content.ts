// Text for the public landing page, kept apart from the layout.
import type { NavIconName } from "../layout/navIcons";

export interface FlowStep {
  icon: NavIconName;
  title: string;
  text: string;
}

export const FLOW_STEPS: FlowStep[] = [
  {
    icon: "factory",
    title: "Manufacturer sends",
    text: "Confirmed agency orders are packed and sent to the warehouse in one handover.",
  },
  {
    icon: "warehouse",
    title: "Warehouse receives",
    text: "Goods are checked in and each agency gets a pickup date, time and loading bay.",
  },
  {
    icon: "truck",
    title: "Agency collects",
    text: "The agency accepts, sends a lorry with a driver and agent, and marks it arrived.",
  },
  {
    icon: "map",
    title: "Outlets get delivered",
    text: "Stock is allocated to retail outlets and every stop is followed live on the map.",
  },
];

export interface Portal {
  icon: NavIconName;
  title: string;
  who: string;
  points: string[];
}

export const PORTALS: Portal[] = [
  {
    icon: "factory",
    title: "Manufacturer",
    who: "Manufacturing admin",
    points: ["Review agency orders", "Send stock to the warehouse", "Track handovers"],
  },
  {
    icon: "warehouse",
    title: "Warehouse",
    who: "Warehouse admin & supervisor",
    points: ["Receive shipments", "Plan pickups and bays", "Confirm lorry loading"],
  },
  {
    icon: "truck",
    title: "Agency",
    who: "Agency manager",
    points: ["Accept dispatches", "Assign lorries, drivers, agents", "Plan delivery trips"],
  },
  {
    icon: "store",
    title: "Delivery agent",
    who: "Mobile app",
    points: ["See today's trip", "Deliver to each outlet", "Record returns"],
  },
];
