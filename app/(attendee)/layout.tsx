import Link from "next/link";
import { Eye } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import type { NavItem } from "@/components/layout/top-nav";
import { requireUser } from "@/lib/auth/session";
import { amIAlum } from "@/lib/data";

/**
 * Attendee pages. Staff open them with "View as Attendee": they start on the
 * dashboard with every event, get the attendee menu (minus the personal
 * pages they have no use for), a "staff view" bar, and a way back.
 */
export default async function AttendeeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const staff = user.role === "staff";
  const alum = !staff && (await amIAlum());

  const nav: NavItem[] = staff
    ? [
        { href: "/dashboard", label: "My Events", match: ["/dashboard", "/events"] },
        { href: "/alums", label: "Alums" },
        { href: "/help", label: "How to Use" },
      ]
    : [
        { href: "/dashboard", label: "My Events", match: ["/dashboard", "/events"] },
        ...(alum ? [{ href: "/alums", label: "Alums" }] : []),
        { href: "/profile", label: "My Profile" },
        { href: "/help", label: "How to Use" },
        { href: "/account", label: "Account" },
      ];

  return (
    <>
      <SiteHeader nav={nav} homeHref="/dashboard" signOut />
      {staff && (
        <div role="status" className="border-b border-hers-blue-light bg-hers-panel px-4 py-2 text-xs text-primary sm:px-6 print:hidden">
          <div className="mx-auto flex max-w-5xl flex-wrap items-start gap-x-3 gap-y-1 sm:flex-nowrap sm:items-center">
            <Eye className="mt-0.5 size-4 shrink-0 sm:mt-0" aria-hidden />
            <span className="min-w-0 flex-1"><strong>Attendee View.</strong> You&rsquo;re seeing the app as attendees do, but with every event. Staff also see every subcommittee, and opening announcements doesn&rsquo;t mark them read.</span>
            <Link href="/admin" className="ml-auto shrink-0 whitespace-nowrap font-semibold underline">Back to Staff Pages</Link>
          </div>
        </div>
      )}
      <main className="pb-16">{children}</main>
    </>
  );
}
