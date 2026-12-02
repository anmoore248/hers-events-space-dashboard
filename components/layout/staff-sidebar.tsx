"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp, Eye, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; exact?: boolean; alsoActive?: string; icon?: LucideIcon; aside?: boolean };

/**
 * "aside" items aren't staff pages: View as Attendee leaves the staff area and
 * How to Use is the guide. They get an outlined, light style and an icon so
 * they stand apart from the pages staff work in.
 */
const items: Item[] = [
  { href: "/admin", label: "Dashboard", exact: true, alsoActive: "/admin/events/" },
  { href: "/admin/events/new", label: "+ New Event", exact: true },
  { href: "/admin/people", label: "Directory" },
  { href: "/admin/staff", label: "Staff" },
  { href: "/admin/activity", label: "Activity Log" },
  { href: "/dashboard", label: "View as Attendee", icon: Eye, aside: true },
  { href: "/admin/help", label: "How to Use", icon: CircleHelp, aside: true },
  { href: "/admin/settings", label: "Settings" },
];

export function StaffSidebar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Staff"
      className="flex gap-1 overflow-x-auto border-b bg-white p-2 md:min-h-[calc(100vh-67px)] md:w-48 md:shrink-0 md:flex-col md:border-b-0 md:border-r md:p-3 print:hidden"
    >
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href ||
            (!!item.alsoActive && pathname.startsWith(item.alsoActive) && pathname !== "/admin/events/new")
          : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2.5 text-[13px] font-semibold no-underline",
              item.aside
                ? active
                  ? "border border-hers-coral-dark bg-hers-coral-dark text-white"
                  : "border border-hers-coral-dark bg-hers-coral-tint text-hers-coral-dark hover:bg-white"
                : active
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-secondary hover:text-primary",
            )}
          >
            {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
