
import type { NavIconName } from "./navIcons";

export interface NavItem {
  label: string;
  to: string;
  icon: NavIconName;
  end?: boolean;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export type PortalNavItem = NavItem | NavSection;

export interface PortalConfig {
  name: string;
  workspace: {
    title: string;
    subtitle: string;
  };
  nav: PortalNavItem[];
  usesDefaultPalette: boolean;
}
