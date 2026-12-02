"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import type { DirectoryPerson, SpeakerRow } from "@/lib/types";

type Entry =
  | { kind: "speaker"; key: string; name: string; title?: string; organization?: string; speaker: SpeakerRow }
  | { kind: "participant"; key: string; name: string; title?: string; organization?: string; person: DirectoryPerson };

const FILTERS = [
  { key: "all", label: "Everyone" },
  { key: "speaker", label: "Speakers" },
  { key: "participant", label: "Participants" },
] as const;

/**
 * Everyone in the event on one page: speakers (linking to their bio and
 * sessions) and participants (name, title, organization, LinkedIn). Emails
 * are never shown (doc §10).
 */
export function DirectoryList({ eventId, people, speakers }: { eventId: string; people: DirectoryPerson[]; speakers: SpeakerRow[] }) {
  const [q, setQ] = React.useState("");
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]["key"]>("all");
  const id = React.useId();

  const entries: Entry[] = [
    ...speakers.map((s): Entry => ({ kind: "speaker", key: `s-${s.id}`, name: s.name, title: s.title, organization: s.organization, speaker: s })),
    ...people.map((p): Entry => ({ kind: "participant", key: `p-${p.id}`, name: p.displayName, title: p.title, organization: p.organization, person: p })),
  ].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));

  const query = q.trim().toLowerCase();
  const shown = entries.filter(
    (e) => (filter === "all" || e.kind === filter) && (!query || `${e.name} ${e.title ?? ""} ${e.organization ?? ""}`.toLowerCase().includes(query)),
  );
  const count = (k: (typeof FILTERS)[number]["key"]) => (k === "all" ? entries.length : entries.filter((e) => e.kind === k).length);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-primary">Directory ({entries.length})</h2>
        <div className="relative w-full sm:w-72">
          <label htmlFor={id} className="sr-only">Search name, title, organization</label>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id={id} type="search" placeholder="Search name, title, organization" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Show">
        {FILTERS.map((f) => (
          <Button key={f.key} size="sm" variant={filter === f.key ? "default" : "outline"} aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
            {f.label} ({count(f.key)})
          </Button>
        ))}
      </div>

      {entries.length === 0 ? (
        <EmptyState title="There is no one listed at this time." />
      ) : shown.length === 0 ? (
        <p className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">No matches. Try a different search or filter.</p>
      ) : (
        <ul className="overflow-hidden rounded-lg border bg-card">
          {shown.map((e) => (
            <li key={e.key} className="border-b last:border-b-0">
              {e.kind === "speaker" ? (
                <Link href={`/events/${eventId}/speakers/${e.speaker.id}`} className="flex items-center justify-between gap-3 px-4 py-3 no-underline hover:bg-muted">
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2 font-bold text-primary">
                      {e.name} <Badge variant="solid">Speaker</Badge>
                    </span>
                    <span className="text-xs text-muted-foreground">{[e.title, e.organization].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="whitespace-nowrap text-xs text-primary">
                    {e.speaker.sessionCount} session{e.speaker.sessionCount === 1 ? "" : "s"} ›
                  </span>
                </Link>
              ) : (
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-bold">
                      {e.name} <Badge>Participant</Badge>
                    </p>
                    <p className="text-xs text-muted-foreground">{[e.title, e.organization].filter(Boolean).join(" · ")}</p>
                  </div>
                  {e.person.linkedin && (
                    <Button asChild variant="outline" size="sm">
                      <a href={e.person.linkedin} target="_blank" rel="noreferrer" className="no-underline" aria-label={`${e.name} on LinkedIn`}>
                        LinkedIn
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
