import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Library,
  GraduationCap,
  NotebookPen,
  Network,
  Map,
  ShieldCheck,
  BarChart3,
  Bookmark,
  CalendarClock,
  Settings,
  ShieldAlert,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Question Bank", href: "/question-bank", icon: Library },
  { label: "Practice", href: "/practice", icon: GraduationCap },
  { label: "Notes", href: "/notes", icon: NotebookPen },
  { label: "Topics", href: "/topics", icon: Network },
  { label: "MLA Map", href: "/mla-map", icon: Map },
  { label: "NICE / Guidelines", href: "/guidelines", icon: ShieldCheck },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { label: "Revision Planner", href: "/planner", icon: CalendarClock },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Admin", href: "/admin", icon: ShieldAlert, adminOnly: true },
];
