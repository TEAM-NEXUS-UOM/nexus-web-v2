import { useEffect, useState } from "react";
import { getWarehouseLocationOptions } from "../../services/warehouseDataService";

interface Props {
  value: string;
  onChange: (bay: string) => void;
  hasError: boolean;
}

/** Loading bay choices are read from existing warehouse allocation records. */
function LoadingBayPicker({ value, onChange, hasError }: Props) {
  const [bays, setBays] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getWarehouseLocationOptions()
      .then(options => { if (active) setBays(options.loadingBays); })
      .catch(() => { if (active) setBays([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Loading bay"
      className={`w-full rounded-xl border bg-white px-3 py-3 text-sm outline-none transition focus:border-brand ${
        hasError ? "border-bad" : "border-line-strong"
      }`}
      disabled={loading || bays.length === 0}
    >
      <option value="">{loading ? "Loading saved bays…" : bays.length ? "Choose a loading bay" : "No saved loading bays available"}</option>
      {bays.map(bay => <option key={bay} value={bay}>{bay}</option>)}
    </select>
  );
}

export default LoadingBayPicker;
