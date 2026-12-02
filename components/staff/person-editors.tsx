"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Pencil, Plus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FormError } from "@/components/form-error";
import { FormField } from "@/components/form-field";
import { useAction } from "@/hooks/use-action";
import { addAttendee } from "@/lib/actions/attendees";
import { addPersonToEvent, saveAlumDetailsFor, updatePersonDetails } from "@/lib/actions/people-records";
import { formatDate } from "@/lib/format";
import { addAttendeeSchema, alumProfileSchema, profileSchema, type AddAttendeeInput } from "@/lib/schemas";
import type { EventOption, PersonAccount } from "@/lib/types";

/** One dialog shell for every editor on the People page. */
function EditorDialog({
  trigger, title, formId, pending, error, submitLabel, open, setOpen, children,
}: {
  trigger: React.ReactNode;
  title: string;
  formId: string;
  pending: boolean;
  error: string | null;
  submitLabel: string;
  open: boolean;
  setOpen: (o: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <>
      {trigger}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
          {children}
          <FormError message={error} />
          <DialogFooter>
            <Button type="submit" form={formId} disabled={pending}>{pending ? "Saving…" : submitLabel}</Button>
            <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

const eventLabel = (e: EventOption) => `${e.name} · ${formatDate(e.startDate)}`;

/** Create: a new person goes straight onto an event's guest list. */
export function AddPersonDialog({ events }: { events: EventOption[] }) {
  const [open, setOpen] = React.useState(false);
  const [eventId, setEventId] = React.useState(events[0]?.id ?? "");
  const { run, pending, error, setError } = useAction();
  const form = useForm<AddAttendeeInput>({
    resolver: zodResolver(addAttendeeSchema),
    defaultValues: { email: "", displayName: "", title: "", organization: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    if (!eventId) return setError("Choose an event.");
    const res = await run(() => addAttendee(eventId, values));
    if (res.ok) { form.reset(); setOpen(false); }
  });

  return (
    <EditorDialog
      trigger={<Button onClick={() => { setError(null); setOpen(true); }} disabled={!events.length}><UserPlus /> Add Person</Button>}
      title="Add a Person"
      formId="add-person-form"
      pending={pending}
      error={error}
      submitLabel="Add to guest list"
      open={open}
      setOpen={setOpen}
    >
      <form id="add-person-form" noValidate className="grid gap-4" onSubmit={onSubmit}>
        <FormField label="Event" required htmlFor="p-event" hint="Everyone belongs to at least one event's guest list.">
          <NativeSelect id="p-event" value={eventId} onChange={(e) => setEventId(e.target.value)}>
            {events.map((e) => <option key={e.id} value={e.id}>{eventLabel(e)}</option>)}
          </NativeSelect>
        </FormField>
        <FormField label="Email" required htmlFor="p-email" error={errors.email?.message} hint="The same address used in Salesforce.">
          <Input id="p-email" type="email" {...form.register("email")} />
        </FormField>
        <FormField label="Display name" required htmlFor="p-name" error={errors.displayName?.message}>
          <Input id="p-name" {...form.register("displayName")} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Title" htmlFor="p-title"><Input id="p-title" {...form.register("title")} /></FormField>
          <FormField label="Organization" htmlFor="p-org"><Input id="p-org" {...form.register("organization")} /></FormField>
        </div>
        <p className="text-xs text-muted-foreground">
          They don&rsquo;t need an account: staff can check them in, track attendance and mark them as an alum. If they want to use the
          app, they sign up with this email and the event&rsquo;s access key.
        </p>
      </form>
    </EditorDialog>
  );
}

type ProfileIn = z.input<typeof profileSchema>;
type ProfileOut = z.output<typeof profileSchema>;

/** Update: name, title, organization and LinkedIn on every current event they're in. */
export function EditPersonDialog({ person }: { person: PersonAccount }) {
  const [open, setOpen] = React.useState(false);
  const { run, pending, error, setError } = useAction();
  const form = useForm<ProfileIn, unknown, ProfileOut>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: person.name, title: person.title ?? "", organization: person.organization ?? "", linkedin: person.linkedin ?? "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const res = await run(() => updatePersonDetails(person.id, values));
    if (res.ok) setOpen(false);
  });

  return (
    <EditorDialog
      trigger={<Button variant="outline" size="sm" onClick={() => { setError(null); form.reset(); setOpen(true); }}><Pencil /> Edit Details</Button>}
      title={`Edit Details — ${person.name}`}
      formId="edit-person-form"
      pending={pending}
      error={error}
      submitLabel="Save"
      open={open}
      setOpen={setOpen}
    >
      <form id="edit-person-form" noValidate className="grid gap-4" onSubmit={onSubmit}>
        <FormField label="Display name" required htmlFor="e-name" error={errors.displayName?.message}>
          <Input id="e-name" {...form.register("displayName")} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Title" htmlFor="e-title"><Input id="e-title" {...form.register("title")} /></FormField>
          <FormField label="Organization" htmlFor="e-org"><Input id="e-org" {...form.register("organization")} /></FormField>
        </div>
        <FormField label="LinkedIn" htmlFor="e-li" error={errors.linkedin?.message}>
          <Input id="e-li" placeholder="linkedin.com/in/name" {...form.register("linkedin")} />
        </FormField>
        <p className="text-xs text-muted-foreground">
          Saved to every event they&rsquo;re currently on (revoked ones are left alone). To change the login email, use Change Email below.
        </p>
      </form>
    </EditorDialog>
  );
}

type AlumIn = z.input<typeof alumProfileSchema>;
type AlumOut = z.output<typeof alumProfileSchema>;

/** Create/update alum details for any alum, with or without an account. */
export function EditAlumDialog({ person }: { person: PersonAccount }) {
  const [open, setOpen] = React.useState(false);
  const { run, pending, error, setError } = useAction();
  const a = person.alumDetails;
  const defaults: AlumIn = {
    currentInstitution: a?.currentInstitution ?? person.organization ?? "",
    cohortYear: a?.cohortYear ? String(a.cohortYear) : "",
    cohortInstitution: a?.cohortInstitution ?? "",
    contactEmail: a?.contactEmail ?? "",
  };
  const form = useForm<AlumIn, unknown, AlumOut>({ resolver: zodResolver(alumProfileSchema), defaultValues: defaults });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const res = await run(() => saveAlumDetailsFor(person.id, values));
    if (res.ok) setOpen(false);
  });

  return (
    <EditorDialog
      trigger={
        <Button variant="outline" size="sm" onClick={() => { setError(null); form.reset(defaults); setOpen(true); }}>
          <Pencil /> {a ? "Edit Alum Details" : "Add Alum Details"}
        </Button>
      }
      title={`Alum Details — ${person.name}`}
      formId="edit-alum-form"
      pending={pending}
      error={error}
      submitLabel="Save"
      open={open}
      setOpen={setOpen}
    >
      <form id="edit-alum-form" noValidate className="grid gap-4" onSubmit={onSubmit}>
        <FormField label="Current institution" htmlFor="al-inst"><Input id="al-inst" {...form.register("currentInstitution")} /></FormField>
        <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
          <FormField label="HERS cohort year" htmlFor="al-year" error={errors.cohortYear?.message}>
            <Input id="al-year" inputMode="numeric" maxLength={4} {...form.register("cohortYear")} />
          </FormField>
          <FormField label="Institution during cohort" htmlFor="al-cinst"><Input id="al-cinst" {...form.register("cohortInstitution")} /></FormField>
        </div>
        <FormField
          label="Contact email"
          htmlFor="al-email"
          error={errors.contactEmail?.message}
          hint="Work or personal. Shown to other alums in the alum directory, so only add one they agreed to share."
        >
          <Input id="al-email" type="email" {...form.register("contactEmail")} />
        </FormField>
        {person.hasAccount && (
          <p className="text-xs text-muted-foreground">They can also change these themselves on their profile.</p>
        )}
      </form>
    </EditorDialog>
  );
}

/** Create: put someone already on People onto another event's guest list. */
export function AddToEventDialog({ person, events }: { person: PersonAccount; events: EventOption[] }) {
  const [open, setOpen] = React.useState(false);
  const available = events.filter((e) => !person.enrollments.some((x) => x.eventId === e.id));
  const [eventId, setEventId] = React.useState(available[0]?.id ?? "");
  const { run, pending, error, setError } = useAction();

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const res = await run(() => addPersonToEvent(person.id, { eventId }));
    if (res.ok) setOpen(false);
  }

  return (
    <EditorDialog
      trigger={
        <Button variant="outline" size="sm" disabled={!available.length} onClick={() => { setError(null); setEventId(available[0]?.id ?? ""); setOpen(true); }}>
          <Plus /> Add to an Event
        </Button>
      }
      title={`Add ${person.name} to an Event`}
      formId="add-to-event-form"
      pending={pending}
      error={error}
      submitLabel="Add to guest list"
      open={open}
      setOpen={setOpen}
    >
      <form id="add-to-event-form" className="grid gap-3" onSubmit={onSubmit}>
        <FormField label="Event" required htmlFor="ate-event">
          <NativeSelect id="ate-event" value={eventId} onChange={(e) => setEventId(e.target.value)}>
            {available.map((e) => <option key={e.id} value={e.id}>{eventLabel(e)}</option>)}
          </NativeSelect>
        </FormField>
        <p className="text-xs text-muted-foreground">
          {person.hasAccount
            ? "They have an account, so the event appears on their dashboard straight away."
            : "They're added to the guest list. Their details are copied from their latest event."}
        </p>
      </form>
    </EditorDialog>
  );
}
