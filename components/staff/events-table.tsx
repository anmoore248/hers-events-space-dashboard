"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { EventCard } from "@/components/event-card";
import { plural } from "@/lib/format";
import type { EventSummary } from "@/lib/types";

const filters = ["Current", "Past", "All"] as const;

/** The staff dashboard's events, as cards with their banners. */
export function EventsTable({ events }: { events: EventSummary[] }) {
  const [filter, setFilter] = React.useState<(typeof filters)[number]>("Current");
  const shown = events.filter((e) =>
    filter === "All" ? true : filter === "Past" ? e.status === "Expired" : e.status !== "Expired",
  );

  return (
    <section aria-labelledby="events-heading" className="min-w-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="events-heading" className="text-base font-bold text-primary">Events</h2>
        <div className="flex gap-2" role="group" aria-label="Filter events">
          {filters.map((f) => (
            <Button key={f} size="sm" variant={f === filter ? "default" : "outline"} aria-pressed={f === filter} onClick={() => setFilter(f)}>
              {f}
            </Button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? (
        <EmptyState
          title={events.length === 0 ? "There are no events at this time." : `There are no ${filter.toLowerCase()} events at this time.`}
        >
          {events.length === 0 && <>Select &ldquo;+ New Event&rdquo; to create one.</>}
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {shown.map((e) => (
            <EventCard
              key={e.id}
              href={`/admin/events/${e.id}`}
              name={e.name}
              startDate={e.startDate}
              endDate={e.endDate}
              location={e.location}
              bannerUrl={e.bannerUrl}
              badges={
                <>
                  <Badge variant={e.status === "Expired" ? "muted" : "default"}>{e.status}</Badge>
                  <Badge variant="muted">{plural(e.attendeeCount, "attendee")}</Badge>
                  {e.groupMeCleanupDue && <Badge variant="coral">GroupMe cleanup due</Badge>}
                </>
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
