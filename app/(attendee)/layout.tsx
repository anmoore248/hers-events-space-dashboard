import Link from "next/link";
import { Eye } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import type { NavItem } from "@/components/layout/top-nav";
import { requireUser } from "@/lib/auth/session";
import { amIAlum } from "@/lib/data";

/**
 * Attendee pages. Staff can open them too, to see an event the way attendees
 * do: they get a "staff view" bar and a way back to the staff pages.
 */
export default async function AttendeeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const staff = user.role === "staff";
  const alum = !staff && (await amIAlum());

  const nav: NavItem[] = staff
    ? [
        { href: "/admin", label: "Staff dashboard" },
        { href: "/admin/help", label: "How to use" },
      ]
    : [
        { href: "/dashboard", label: "My events", match: ["/dashboard", "/events"] },
        ...(alum ? [{ href: "/alumni", label: "Alumni" }] : []),
        { href: "/profile", label: "My profile" },
        { href: "/help", label: "How to use" },
        { href: "/account", label: "Account" },
      ];

  return (
    <>
      <SiteHeader nav={nav} homeHref={staff ? "/admin" : "/dashboard"} signOut />
      {staff && (
        <div role="status" className="border-b border-hers-blue-light bg-hers-panel px-4 py-2 text-xs text-primary sm:px-6 print:hidden">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-1">
            <Eye className="size-4" aria-hidden />
            <span><strong>Attendee view.</strong> You&rsquo;re seeing what attendees see. As staff you also see every subcommittee, and opening announcements doesn&rsquo;t mark them read.</span>
            <Link href="/admin" className="ml-auto font-semibold underline">Back to staff pages</Link>
          </div>
        </div>
      )}
      <main className="pb-16">{children}</main>
    </>
  );
}
