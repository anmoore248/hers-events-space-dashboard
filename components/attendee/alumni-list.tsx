"use client";

import { Badge } from "@/components/ui/badge";
import { SearchableList } from "./searchable-list";
import type { AlumEntry } from "@/lib/types";

/**
 * The alumni directory. Shows what each alum chose to add on their profile;
 * the contact email appears only if they entered one.
 */
export function AlumniList({ alumni }: { alumni: AlumEntry[] }) {
  return (
    <SearchableList
      title="HERS alumni"
      items={alumni}
      getKey={(a) => a.userId}
      placeholder="Search name, institution, year, program"
      noItemsText="There are no alumni listed at this time."
      searchText={(a) =>
        `${a.name} ${a.currentInstitution ?? ""} ${a.cohortInstitution ?? ""} ${a.cohortYear ?? ""} ${a.programs.map((p) => p.eventName).join(" ")}`
      }
      renderItem={(a) => (
        <div className="grid gap-1 px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-4">
          <div className="min-w-0">
            <p className="font-bold">{a.name}</p>
            {a.currentInstitution && <p className="text-sm">{a.currentInstitution}</p>}
            <p className="text-xs text-muted-foreground">
              {a.cohortYear && <>HERS cohort {a.cohortYear}</>}
              {a.cohortYear && a.cohortInstitution && " · "}
              {a.cohortInstitution && <>then at {a.cohortInstitution}</>}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {a.programs.map((p) => (
                <Badge key={p.eventId} variant="muted">{p.eventName} · {p.year}</Badge>
              ))}
            </div>
          </div>
          {a.contactEmail && (
            <a href={`mailto:${a.contactEmail}`} className="break-all text-sm text-primary underline">{a.contactEmail}</a>
          )}
        </div>
      )}
    />
  );
}
