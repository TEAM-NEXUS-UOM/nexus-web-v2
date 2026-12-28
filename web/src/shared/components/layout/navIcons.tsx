import type { ReactNode } from "react";

// 16px outline icons (Lucide style, 2px stroke) for the sidebar of every portal.
const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const icons = {
  overview: (
    <Icon>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </Icon>
  ),
  box: (
    <Icon>
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9" />
    </Icon>
  ),
  list: (
    <Icon>
      <path d="M4 7h16M4 12h16M4 17h10" />
    </Icon>
  ),
  truck: (
    <Icon>
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </Icon>
  ),
  map: (
    <Icon>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" />
    </Icon>
  ),
  team: (
    <Icon>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6" />
    </Icon>
  ),
  store: (
    <Icon>
      <path d="M4 9h16l-1-5H5zM5 9v11h14V9M9 20v-6h6v6" />
    </Icon>
  ),
  document: (
    <Icon>
      <path d="M7 3h10l2 3v15H5V6zM9 10h6M9 14h6M9 18h3" />
    </Icon>
  ),
  settings: (
    <Icon>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
    </Icon>
  ),
  calendar: (
    <Icon>
      <rect x="3" y="4.5" width="18" height="16" rx="3" />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
    </Icon>
  ),
  check: (
    <Icon>
      <path d="M9 12l2 2 4-4" />
      <path d="M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6z" />
    </Icon>
  ),
  badge: (
    <Icon>
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <circle cx="12" cy="10" r="2.5" />
      <path d="M8 17c.8-1.6 2.3-2.5 4-2.5s3.2.9 4 2.5" />
    </Icon>
  ),
  edit: (
    <Icon>
      <path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />
    </Icon>
  ),
  chart: (
    <Icon>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </Icon>
  ),
  factory: (
    <Icon>
      <path d="M3 21V10l6 3V10l6 3V6l6 3v12zM7 17h2M12 17h2M17 17h2" />
    </Icon>
  ),
  warehouse: (
    <Icon>
      <path d="M3 9.5 12 4l9 5.5V21H3zM7 21v-7h10v7M7 17h10" />
    </Icon>
  ),
  alert: (
    <Icon>
      <path d="M12 3 2 20h20zM12 10v4M12 17.5v.5" />
    </Icon>
  ),
  signOut: (
    <Icon>
      <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />
    </Icon>
  ),
};

export type NavIconName = keyof typeof icons;

/** One sidebar icon by name. */
export function NavIcon({ name }: { name: NavIconName }) {
  return icons[name];
}
