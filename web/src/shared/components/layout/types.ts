import type { NavIconName } from "./navIcons";

export interface NavItem {
  label: string;
  to: string;
  icon: NavIconName;
  /** Match the path exactly (for an index route such as "/manufacturer"). */
  end?: boolean;
}

/** Everything that differs between portals; the shell itself is the same for all. */
export interface PortalConfig {
  /** Short name in the logo badge and breadcrumb, e.g. "Agency". */
  name: string;
  /** The card under the logo. */
  workspace: { title: string; subtitle: string };
  nav: NavItem[];
  /**
   * True for portals whose pages use Tailwind's default palette (bg-white, slate, blue…).
   * In dark mode those colours are pointed at the theme (see .nx-compat in index.css).
   */
  usesDefaultPalette: boolean;
}
