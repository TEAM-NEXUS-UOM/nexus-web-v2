// Loading bays at the warehouse. A fixed list for now; move it to the backend when
// each warehouse needs its own bays.
const BAY_COUNT = 10;

export const LOADING_BAYS: string[] = Array.from(
  { length: BAY_COUNT },
  (_, i) => `BAY-${String(i + 1).padStart(2, "0")}`,
);
