import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import { divIcon, latLngBounds, type LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";

export interface OutletPoint {
  id: string;
  name: string;
  /** Short text inside the beacon, e.g. the stop number. */
  badge?: string;
  /** Second line in the tooltip, e.g. the area or stop status. */
  detail?: string;
  latitude: number;
  longitude: number;
  /** Dimmed beacon without the pulse, e.g. a finished stop. */
  muted?: boolean;
}

interface Props {
  points: OutletPoint[];
  heightClass?: string;
}

// Colombo, used only when there is nothing to show yet.
const DEFAULT_CENTER: LatLngTuple = [6.9271, 79.8612];
const DEFAULT_ZOOM = 10;
const SINGLE_POINT_ZOOM = 14;
const FIT_PADDING: [number, number] = [40, 40];

const hasLocation = (p: OutletPoint) =>
  Number.isFinite(p.latitude) &&
  Number.isFinite(p.longitude) &&
  !(p.latitude === 0 && p.longitude === 0);

const beaconIcon = (badge: string | undefined, muted: boolean) =>
  divIcon({
    className: "",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    html: `<span class="relative flex h-[30px] w-[30px] items-center justify-center">
      ${muted ? "" : '<span class="nx-beacon-ring absolute inset-0 rounded-full bg-brand"></span>'}
      <span class="relative flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[11px] font-bold text-white shadow-md ${muted ? "bg-ink-3" : "bg-brand"}">${badge ?? ""}</span>
    </span>`,
  });

/** Zooms the map so every beacon is visible whenever the set of points changes. */
function FitToPoints({ points }: { points: LatLngTuple[] }) {
  const map = useMap();
  const key = JSON.stringify(points);
  useEffect(() => {
    const list = JSON.parse(key) as LatLngTuple[];
    if (list.length === 1) map.setView(list[0], SINGLE_POINT_ZOOM);
    else if (list.length > 1)
      map.fitBounds(latLngBounds(list), { padding: FIT_PADDING });
  }, [map, key]);
  return null;
}

/** OpenStreetMap with a pulsing beacon for each retail outlet. No route is drawn. */
function OutletMap({ points, heightClass = "h-80 lg:h-[26rem]" }: Props) {
  const located = points.filter(hasLocation);
  const latLngs = located.map((p): LatLngTuple => [p.latitude, p.longitude]);
  const missing = points.length - located.length;

  return (
    <div className="relative isolate z-0 overflow-hidden rounded-2xl border border-line">
      <MapContainer
        center={latLngs[0] ?? DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        scrollWheelZoom={false}
        className={`${heightClass} w-full`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitToPoints points={latLngs} />
        {located.map((p) => (
          <Marker
            key={p.id}
            position={[p.latitude, p.longitude]}
            icon={beaconIcon(p.badge, !!p.muted)}
          >
            <Tooltip direction="top" offset={[0, -12]}>
              <strong>{p.name}</strong>
              {p.detail && <div>{p.detail}</div>}
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>

      {missing > 0 && (
        <p className="absolute bottom-2 left-2 z-[400] rounded-full bg-surface/90 px-3 py-1 text-[11px] text-ink-2 shadow">
          {missing} outlet{missing === 1 ? " has" : "s have"} no map location
        </p>
      )}
    </div>
  );
}

export default OutletMap;
