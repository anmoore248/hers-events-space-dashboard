"use server";

import { and, desc, eq, isNull, ne, or } from "drizzle-orm";
import { authAdmin } from "@/lib/auth/admin";
import { atomic, db } from "@/lib/db";
import { alumProfiles, enrollments, events, members, user } from "@/lib/db/schema";
import { ACTIONS, activityInsert } from "@/lib/activity";
import type { ActionResult } from "@/lib/action-result";
import {
  addToEventSchema, alumProfileSchema, profileSchema,
  type AddToEventInput, type AlumProfileInput, type ProfileInput,
} from "@/lib/schemas";
import { done, fail, friendly, isUuid, NOT_FOUND, NOT_STAFF, parse, staffOnly } from "./_helpers";

/**
 * Staff create, edit and delete people from the People page, including people
 * who never made an account ("guests"). A person is either an account id or
 * "guest:<email>", the same ids the People page uses.
 */

type Person =
  | { kind: "account"; id: string; name: string; email: string; role: string }
  | { kind: "guest"; email: string; name: string };

async function findPerson(personId: string): Promise<Person | null> {
  if (personId.startsWith("guest:")) {
    const email = personId.slice("guest:".length).toLowerCase();
    const [row] = await db
      .select({ name: enrollments.displayName })
      .from(enrollments)
      .innerJoin(events, eq(events.id, enrollments.eventId))
      .where(and(eq(enrollments.invitedEmail, email), isNull(enrollments.userId)))
      .orderBy(desc(events.startDate))
      .limit(1);
    return row ? { kind: "guest", email, name: row.name } : null;
  }
  if (!isUuid(personId)) return null;
  const [u] = await db
    .select({ id: user.id, name: user.name, email: user.email, role: members.role })
    .from(user)
    .innerJoin(members, eq(members.userId, user.id))
    .where(eq(user.id, personId))
    .limit(1);
  return u ? { kind: "account", ...u } : null;
}

/** The person's guest-list rows: by account, or by email for rows nobody has signed up with. */
function whosRows(p: Person) {
  return p.kind === "account" ? eq(enrollments.userId, p.id) : and(eq(enrollments.invitedEmail, p.email), isNull(enrollments.userId));
}

const label = (p: Person) => `${p.name} (${p.email})`;

/** Name, title, organization and LinkedIn on every current (not revoked) event they're in. */
export async function updatePersonDetails(personId: string, values: ProfileInput): Promise<ActionResult> {
  const me = await staffOnly();
  if (!me) return fail(NOT_STAFF);
  const v = parse(profileSchema, values);
  if ("error" in v) return fail(v.error);
  const p = await findPerson(personId);
  if (!p) return fail(NOT_FOUND);

  if (p.kind === "account" && p.name !== v.data.displayName) {
    try {
      await authAdmin.updateUser(p.id, { name: v.data.displayName });
    } catch (err) {
      return friendly(err);
    }
  }
  await atomic([
    db
      .update(enrollments)
      .set({
        displayName: v.data.displayName,
        title: v.data.title || null,
        organization: v.data.organization || null,
        linkedin: v.data.linkedin || null,
      })
      .where(and(whosRows(p), ne(enrollments.status, "revoked"))),
    activityInsert({ actorId: me.id, action: ACTIONS.personEdited, details: label(p) }),
  ]);
  return done();
}

/** Staff fill in or correct alum directory details, for alums with or without an account. */
export async function saveAlumDetailsFor(personId: string, values: AlumProfileInput): Promise<ActionResult> {
  const me = await staffOnly();
  if (!me) return fail(NOT_STAFF);
  const v = parse(alumProfileSchema, values);
  if ("error" in v) return fail(v.error);
  const p = await findPerson(personId);
  if (!p) return fail(NOT_FOUND);

  const row = {
    currentInstitution: v.data.currentInstitution || null,
    cohortYear: v.data.cohortYear ? Number(v.data.cohortYear) : null,
    cohortInstitution: v.data.cohortInstitution || null,
    contactEmail: v.data.contactEmail || null,
    updatedBy: me.id,
  };
  const save =
    p.kind === "account"
      ? db.insert(alumProfiles).values({ userId: p.id, ...row }).onConflictDoUpdate({ target: alumProfiles.userId, set: row })
      : db.insert(alumProfiles).values({ guestEmail: p.email, ...row }).onConflictDoUpdate({ target: alumProfiles.guestEmail, set: row });
  try {
    await atomic([save, activityInsert({ actorId: me.id, action: ACTIONS.alumDetailsEdited, details: label(p) })]);
  } catch (err) {
    return friendly(err);
  }
  return done();
}

/** Puts an existing person on another event's guest list. Someone with an account gets access straight away. */
export async function addPersonToEvent(personId: string, values: AddToEventInput): Promise<ActionResult> {
  const me = await staffOnly();
  if (!me) return fail(NOT_STAFF);
  const v = parse(addToEventSchema, values);
  if ("error" in v) return fail(v.error);
  const p = await findPerson(personId);
  if (!p) return fail(NOT_FOUND);
  if (p.kind === "account" && p.role === "staff") return fail("Staff can already see every event.");
  const [event] = await db.select({ id: events.id, name: events.name }).from(events).where(eq(events.id, v.data.eventId)).limit(1);
  if (!event) return fail(NOT_FOUND);

  const [already] = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .where(
      and(
        eq(enrollments.eventId, event.id),
        p.kind === "account" ? or(eq(enrollments.invitedEmail, p.email), eq(enrollments.userId, p.id)) : eq(enrollments.invitedEmail, p.email),
      ),
    )
    .limit(1);
  if (already) return fail(`${p.name} is already on the ${event.name} guest list.`);

  // Copy their most recent event profile so they don't start blank.
  const [latest] = await db
    .select({ displayName: enrollments.displayName, title: enrollments.title, organization: enrollments.organization, linkedin: enrollments.linkedin })
    .from(enrollments)
    .innerJoin(events, eq(events.id, enrollments.eventId))
    .where(whosRows(p))
    .orderBy(desc(events.startDate))
    .limit(1);

  try {
    await atomic([
      db.insert(enrollments).values({
        eventId: event.id,
        invitedEmail: p.email,
        displayName: latest?.displayName ?? p.name,
        title: latest?.title ?? null,
        organization: latest?.organization ?? null,
        linkedin: latest?.linkedin ?? null,
        ...(p.kind === "account" ? { userId: p.id, status: "active" as const, activatedAt: new Date() } : {}),
      }),
      activityInsert({ actorId: me.id, action: ACTIONS.addedToEvent, details: `${label(p)} to ${event.name}`, eventId: event.id }),
    ]);
  } catch (err) {
    return friendly(err);
  }
  return done();
}

/**
 * Permanently deletes someone who never made an account: every guest-list
 * entry (with their check-ins and subcommittee places) and their alum details.
 * Accounts are deactivated instead, so their history stays.
 */
export async function deleteGuest(personId: string): Promise<ActionResult> {
  const me = await staffOnly();
  if (!me) return fail(NOT_STAFF);
  const p = await findPerson(personId);
  if (!p) return fail(NOT_FOUND);
  if (p.kind === "account") return fail("People with an account can't be deleted. Deactivate the account instead.");
  await atomic([
    db.delete(enrollments).where(whosRows(p)),
    db.delete(alumProfiles).where(and(eq(alumProfiles.guestEmail, p.email), isNull(alumProfiles.userId))),
    activityInsert({ actorId: me.id, action: ACTIONS.personDeleted, details: label(p) }),
  ]);
  return done();
}

/**
 * Permanently removes one guest-list entry, with its check-ins and
 * subcommittee places. Revoke keeps the record; this doesn't.
 */
export async function deleteEnrollment(eventId: string, enrollmentId: string): Promise<ActionResult> {
  const me = await staffOnly();
  if (!me) return fail(NOT_STAFF);
  if (!isUuid(eventId) || !isUuid(enrollmentId)) return fail(NOT_FOUND);
  const [row] = await db
    .select({ name: enrollments.displayName, email: enrollments.invitedEmail, userId: enrollments.userId, eventName: events.name })
    .from(enrollments)
    .innerJoin(events, eq(events.id, enrollments.eventId))
    .where(and(eq(enrollments.id, enrollmentId), eq(enrollments.eventId, eventId)))
    .limit(1);
  if (!row) return fail(NOT_FOUND);

  // The last guest-list entry of someone with no account takes their alum details with it.
  const [other] = row.userId
    ? [{ id: "account" }]
    : await db
        .select({ id: enrollments.id })
        .from(enrollments)
        .where(and(eq(enrollments.invitedEmail, row.email), isNull(enrollments.userId), ne(enrollments.id, enrollmentId)))
        .limit(1);
  await atomic([
    db.delete(enrollments).where(eq(enrollments.id, enrollmentId)),
    ...(other ? [] : [db.delete(alumProfiles).where(and(eq(alumProfiles.guestEmail, row.email), isNull(alumProfiles.userId)))]),
    activityInsert({ actorId: me.id, action: ACTIONS.attendeeDeleted, details: `${row.name} (${row.email}) from ${row.eventName}`, eventId }),
  ]);
  return done();
}

