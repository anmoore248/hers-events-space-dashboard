"use client";

import * as React from "react";
import Link from "next/link";
import { GraduationCap, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { ConfirmButton } from "@/components/confirm-button";
import { FormError } from "@/components/form-error";
import { useAction } from "@/hooks/use-action";
import { AddToEventDialog, EditAlumDialog, EditPersonDialog } from "./person-editors";
import { setAlumStatus } from "@/lib/actions/attendees";
import { deleteEnrollment, deleteGuest } from "@/lib/actions/people-records";
import { changeEmail, clearPassword, retireAccount, setDeactivated } from "@/lib/actions/people";
import { formatDate } from "@/lib/format";
import type { EventOption, PersonAccount, PersonEnrollment } from "@/lib/types";

const statusVariant = { Active: "default", "Password cleared": "coral", Deactivated: "muted", "No account": "muted" } as const;

function summary(enrollments: PersonEnrollment[]) {
  const active = enrollments.filter((e) => e.status === "active").length;
  const past = enrollments.filter((e) => e.status === "expired").length;
  const invited = enrollments.filter((e) => e.status === "invited").length;
  const parts = [active && `${active} active`, invited && `${invited} invited`, past && `${past} past`].filter(Boolean);
  return parts.length ? parts.join(" · ") : "No current events";
}

function ChangeEmail({ person }: { person: PersonAccount }) {
  const [value, setValue] = React.useState("");
  const first = person.name.split(" ")[0];
  return (
    <ConfirmButton
      label="Change email"
      title="Change email"
      confirmLabel="Change email"
      description={
        <p>
          Confirm the request is genuine first. {first} will be signed out everywhere and log in with the new address and their existing password. Their invitation email is updated on every event.
        </p>
      }
      onConfirm={() => changeEmail(person.id, value)}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="new-email">New email</Label>
        <Input id="new-email" type="email" value={value} onChange={(e) => setValue(e.target.value)} />
        <p className="text-xs text-muted-foreground"><strong>Reminder:</strong> also update this email in Salesforce.</p>
      </div>
    </ConfirmButton>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function PersonCard({ person, events }: { person: PersonAccount; events: EventOption[] }) {
  const first = person.name.split(" ")[0] || person.name;
  const a = person.alumDetails;
  const hasAlumDetails = !!a && !!(a.currentInstitution || a.cohortYear || a.cohortInstitution || a.contactEmail);
  return (
    <Card>
      <CardContent className="grid gap-5 pt-5">
        <div>
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold text-primary">
            {person.name}
            {person.isMe && <Badge variant="solid">{person.role === "staff" ? "Staff · You" : "You"}</Badge>}
            <Badge variant={statusVariant[person.status]}>{person.status}</Badge>
            {person.alum && <Badge variant="solid">Alum</Badge>}
          </h2>
          <p className="text-xs text-muted-foreground">
            {person.email} · {person.role === "staff" ? "Staff" : "Attendee"}
            {person.createdAt && <> · account created {formatDate(person.createdAt)}</>}
          </p>
          {!person.hasAccount && (
            <p className="mt-2 rounded-md bg-hers-panel px-3 py-2 text-xs text-primary">
              On a guest list but hasn&rsquo;t signed up. Staff can still edit their details, check them in, export their attendance,
              and mark them as an alum with alum details. Account options appear once they sign up.
            </p>
          )}
        </div>

        {person.role === "attendee" && (
          <div className="flex flex-wrap gap-2">
            <EditPersonDialog person={person} />
            <AddToEventDialog person={person} events={events} />
          </div>
        )}

        <div>
          <h3 className="mb-1.5 text-xs font-semibold">Events</h3>
          {person.enrollments.length === 0 ? (
            <p className="text-xs text-muted-foreground">Not enrolled in any events.</p>
          ) : (
            <ul className="divide-y rounded-lg border">
              {person.enrollments.map((e) => <EventRow key={e.enrollmentId} person={person} enrollment={e} />)}
            </ul>
          )}
        </div>

        {person.alum && (
          <div className="rounded-lg border border-hers-blue-light/60 bg-hers-panel p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-primary">
                <GraduationCap className="size-4" aria-hidden /> Alum Details
              </h3>
              <EditAlumDialog person={person} />
            </div>
            {hasAlumDetails ? (
              <dl className="grid gap-3 sm:grid-cols-2">
                <Detail label="Current institution">{a?.currentInstitution ?? "—"}</Detail>
                <Detail label="HERS cohort year">{a?.cohortYear ?? "—"}</Detail>
                <Detail label="Institution during cohort">{a?.cohortInstitution ?? "—"}</Detail>
                <Detail label="Contact email">
                  {a?.contactEmail ? (
                    <a href={"mailto:" + a.contactEmail} className="break-all text-primary underline">{a.contactEmail}</a>
                  ) : (
                    "—"
                  )}
                </Detail>
              </dl>
            ) : (
              <p className="text-xs text-muted-foreground">
                No alum details yet. Add them here
                {person.hasAccount ? `, or ${first} can add them on their profile.` : "."}
              </p>
            )}
          </div>
        )}

        {person.hasAccount && (
          <div className="flex flex-wrap gap-2 border-t pt-4">
            <ConfirmButton
              label="Reset password"
              title="Reset password"
              confirmLabel="Reset password"
              description={
                <p>
                  Removes {first}&rsquo;s password and signs them out everywhere. Reply only to <strong>{person.email}</strong> and tell them to go to Sign up with any of their access keys to choose a new password.
                </p>
              }
              onConfirm={() => clearPassword(person.id)}
            />
            <ChangeEmail person={person} />
            {person.status === "Deactivated" ? (
              <ConfirmButton label="Reactivate" title={`Reactivate ${person.name}?`} confirmLabel="Reactivate" onConfirm={() => setDeactivated(person.id, false)} />
            ) : (
              <ConfirmButton
                label="Deactivate"
                title={`Deactivate ${person.name}?`}
                confirmLabel="Deactivate"
                destructive
                variant="destructive"
                description={<p>Blocks login and ends their sessions. The account and its history are kept.</p>}
                onConfirm={() => setDeactivated(person.id, true)}
              />
            )}
            {person.role === "attendee" && (
              <ConfirmButton
                label="Free up this email"
                title="Free up this email address?"
                confirmLabel="Move to placeholder and deactivate"
                destructive
                description={
                  <>
                    <p>Use this for a duplicate account, so the address can be moved to the person&rsquo;s original account.</p>
                    <p>This account&rsquo;s email changes to a placeholder (for example retired-1042@invalid) and it is deactivated. Its history stays in the activity log. Any profile edits on its enrollments are lost.</p>
                  </>
                }
                onConfirm={() => retireAccount(person.id)}
              />
            )}
          </div>
        )}

        {!person.hasAccount && (
          <div className="border-t pt-4">
            <ConfirmButton
              label="Delete Person"
              title={`Delete ${person.name}?`}
              confirmLabel="Delete permanently"
              destructive
              variant="destructive"
              description={
                <>
                  <p>
                    Removes {first} from every guest list ({person.enrollments.length}), with their check-ins, subcommittee places and alum
                    details. This can&rsquo;t be undone.
                  </p>
                  <p>To keep their attendance history, revoke them on the event&rsquo;s Attendees tab instead.</p>
                </>
              }
              onConfirm={() => deleteGuest(person.id)}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** One event on the person's card: open it, mark or unmark alum, or remove them from its guest list. */
function EventRow({ person, enrollment: e }: { person: PersonAccount; enrollment: PersonEnrollment }) {
  const { run, pending, error } = useAction();
  const first = person.name.split(" ")[0] || person.name;
  return (
    <li className="grid gap-2 px-3 py-2.5 sm:flex sm:items-center sm:gap-3">
      <div className="min-w-0 flex-1">
        <Link href={`/admin/events/${e.eventId}/attendees`} className="font-semibold text-primary underline">{e.eventName}</Link>
        <div className="mt-1 flex flex-wrap gap-1.5">
          <Badge variant={e.status === "active" ? "default" : e.status === "revoked" ? "coral" : "muted"} className="capitalize">{e.status}</Badge>
          {e.alum && <Badge variant="solid">Alum</Badge>}
        </div>
        <FormError message={error} />
      </div>
      <div className="flex flex-wrap gap-2">
        {e.status !== "revoked" && (
          <Button variant="outline" size="sm" disabled={pending} onClick={() => run(() => setAlumStatus(e.eventId, [e.enrollmentId], !e.alum))}>
            {e.alum ? "Remove Alum" : "Mark Alum"}
          </Button>
        )}
        <ConfirmButton
          label="Remove"
          title={`Remove ${first} from ${e.eventName}?`}
          confirmLabel="Remove permanently"
          destructive
          description={
            <>
              <p>Deletes this guest-list entry with its check-ins and subcommittee places. This can&rsquo;t be undone.</p>
              <p>To keep their history, revoke them on the event&rsquo;s Attendees tab instead.</p>
            </>
          }
          onConfirm={() => deleteEnrollment(e.eventId, e.enrollmentId)}
        />
      </div>
    </li>
  );
}

const FILTERS = {
  all: { label: "Everyone", test: () => true },
  attendee: { label: "Attendees", test: (p: PersonAccount) => p.role === "attendee" },
  alum: { label: "Alums", test: (p: PersonAccount) => p.alum },
  staff: { label: "Staff", test: (p: PersonAccount) => p.role === "staff" },
  guest: { label: "No account", test: (p: PersonAccount) => !p.hasAccount },
  deactivated: { label: "Deactivated", test: (p: PersonAccount) => p.status === "Deactivated" },
} as const;

type FilterKey = keyof typeof FILTERS;

/**
 * Everyone, listed on the left, with the chosen person beside it (doc §5.4,
 * §5.6, §7). This is also the staff view of alums. A chosen account is kept in
 * the URL (?id=) so it can be linked to; emails never go in the URL.
 */
export function PeopleDirectory({ people, events, initialId }: { people: PersonAccount[]; events: EventOption[]; initialId?: string }) {
  const [q, setQ] = React.useState("");
  const [filter, setFilter] = React.useState<FilterKey>("all");
  const [selectedId, setSelectedId] = React.useState<string | undefined>(initialId);
  const detailRef = React.useRef<HTMLDivElement>(null);

  const query = q.trim().toLowerCase();
  const shown = people.filter(
    (p) =>
      FILTERS[filter].test(p) &&
      (!query ||
        [p.name, p.email, p.organization, p.alumDetails?.currentInstitution].filter(Boolean).join(" ").toLowerCase().includes(query)),
  );
  const selected = people.find((p) => p.id === selectedId);

  function choose(p: PersonAccount) {
    setSelectedId(p.id);
    window.history.replaceState(null, "", p.hasAccount ? "/admin/people?id=" + p.id : "/admin/people");
    // On narrow screens the details sit below the list, so bring them into view.
    if (window.matchMedia("(max-width: 1023px)").matches) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section aria-label="Directory" className="grid gap-3">
        <div className="grid gap-2 sm:grid-cols-[1fr_11rem] lg:grid-cols-1 xl:grid-cols-[1fr_11rem]">
          <div className="relative">
            <Label htmlFor="people-search" className="sr-only">Search by name, email or institution</Label>
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="people-search"
              type="search"
              placeholder="Search name, email, institution"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-9"
            />
          </div>
          <NativeSelect aria-label="Show" value={filter} onChange={(e) => setFilter(e.target.value as FilterKey)}>
            {(Object.keys(FILTERS) as FilterKey[]).map((key) => (
              <option key={key} value={key}>
                {FILTERS[key].label} ({people.filter(FILTERS[key].test).length})
              </option>
            ))}
          </NativeSelect>
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          Showing {shown.length} of {people.length}
        </p>

        <ul className="max-h-[calc(100vh-16rem)] min-h-40 overflow-y-auto rounded-lg border bg-card">
          {shown.map((p) => {
            const active = p.id === selectedId;
            return (
              <li key={p.id} className="border-b last:border-b-0">
                <button
                  type="button"
                  onClick={() => choose(p)}
                  aria-current={active ? "true" : undefined}
                  className={cn("grid w-full gap-0.5 px-4 py-3 text-left hover:bg-secondary", active && "bg-hers-panel hover:bg-hers-panel")}
                >
                  <span className="flex flex-wrap items-center gap-1.5 font-bold">
                    {p.name}
                    {p.role === "staff" && <Badge variant={p.isMe ? "solid" : "default"}>{p.isMe ? "Staff · You" : "Staff"}</Badge>}
                    {p.alum && <Badge variant="solid">Alum</Badge>}
                    {p.status !== "Active" && <Badge variant={statusVariant[p.status]}>{p.status}</Badge>}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">{p.email}</span>
                  {p.role === "attendee" && <span className="text-xs text-muted-foreground">{summary(p.enrollments)}</span>}
                </button>
              </li>
            );
          })}
          {shown.length === 0 && (
            <li className="p-6 text-sm text-muted-foreground">
              {people.length ? "No one matches. Try a different search or filter." : "There are no people yet."}
            </li>
          )}
        </ul>
      </section>

      <div ref={detailRef} className="scroll-mt-4 lg:sticky lg:top-4">
        {selected ? (
          <PersonCard key={selected.id + selected.email + selected.status} person={selected} events={events} />
        ) : (
          <div className="rounded-lg border border-dashed bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            Choose someone from the list to see their events, alum details and account options.
          </div>
        )}
      </div>
    </div>
  );
}
