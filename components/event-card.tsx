import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { EventBanner } from "@/components/event-banner";
import { formatDateRange } from "@/lib/format";

/**
 * One event as a card: the banner across the top (or a grey block when the
 * event has none, or its link is broken), then the name, dates, location and
 * badges. Used by the staff dashboard and the attendee dashboard.
 */
export function EventCard({
  href,
  name,
  startDate,
  endDate,
  location,
  bannerUrl,
  corner,
  badges,
}: {
  href: string;
  name: string;
  startDate: string;
  endDate: string;
  location?: string;
  bannerUrl?: string;
  /** Top-right of the title row, e.g. an unread count. */
  corner?: React.ReactNode;
  badges?: React.ReactNode;
}) {
  const placeholder = (
    <div className="flex aspect-[4/1] w-full items-center justify-center bg-neutral-200 text-neutral-400">
      <ImageIcon className="size-6" aria-hidden />
    </div>
  );
  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-lg border bg-card no-underline shadow-xs transition-colors hover:border-hers-blue-light focus-visible:border-primary"
    >
      <EventBanner url={bannerUrl} className="aspect-[4/1]" fallback={placeholder} />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold text-primary group-hover:underline">{name}</h3>
          {corner}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {[formatDateRange(startDate, endDate), location].filter(Boolean).join(" · ")}
        </p>
        {badges && <div className="mt-auto flex flex-wrap gap-2 pt-3">{badges}</div>}
      </div>
    </Link>
  );
}
