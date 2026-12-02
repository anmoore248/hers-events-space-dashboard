import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { EventCard } from "@/components/event-card";
import { getCurrentUser, getMyEvents } from "@/lib/data";
import type { MyEvent } from "@/lib/types";

export const metadata: Metadata = { title: "My Events" };

function Card({ event }: { event: MyEvent }) {
  return (
    <EventCard
      href={`/events/${event.id}`}
      name={event.name}
      startDate={event.startDate}
      endDate={event.endDate}
      location={event.location}
      bannerUrl={event.bannerUrl}
      corner={event.unread > 0 && !event.readOnly ? <Badge variant="coral">{event.unread} unread</Badge> : undefined}
      badges={
        <>
          <Badge variant={event.readOnly ? "muted" : "default"}>{event.readOnly ? "Past · view only" : "Active"}</Badge>
          {event.alum && <Badge variant="solid">HERS alum</Badge>}
        </>
      }
    />
  );
}

/**
 * The attendee's home page. Staff land here from "View as Attendee" and see
 * every event, laid out exactly as attendees see their own.
 */
export default async function DashboardPage() {
  const [me, events] = await Promise.all([getCurrentUser(), getMyEvents()]);
  const staff = me?.role === "staff";
  const current = events.filter((e) => !e.readOnly);
  const past = events.filter((e) => e.readOnly);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">My Events</h1>
          {staff && (
            <p className="mt-1 text-sm text-muted-foreground">
              As staff you see every event here. Each attendee sees only the events they&rsquo;re on the guest list for.
            </p>
          )}
        </div>
        {!staff && (
          <Button asChild>
            <Link href="/dashboard/add-event" className="no-underline">
              <Plus /> Add an Event
            </Link>
          </Button>
        )}
      </div>

      {events.length === 0 ? (
        <EmptyState title="There are no events at this time.">
          {staff ? "Create an event from the staff pages first." : <>When you receive a HERS invitation, select &ldquo;Add an Event&rdquo; and enter the access key from that email.</>}
        </EmptyState>
      ) : (
        <>
          <section aria-labelledby="current-heading" className="mb-8">
            <h2 id="current-heading" className="mb-3 text-sm font-bold text-primary">Current &amp; Upcoming</h2>
            {current.length ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {current.map((e) => <Card key={e.id} event={e} />)}
              </div>
            ) : (
              <EmptyState title="There are no current or upcoming events." />
            )}
          </section>

          {past.length > 0 && (
            <section aria-labelledby="past-heading">
              <h2 id="past-heading" className="mb-1 text-sm font-bold text-primary">My Past Programs</h2>
              <p className="mb-3 text-xs text-muted-foreground">
                Every HERS program you&rsquo;ve been part of. You can still open the agenda, speakers and announcements.
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {past.map((e) => <Card key={e.id} event={e} />)}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
