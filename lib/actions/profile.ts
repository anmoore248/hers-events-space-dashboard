"use server";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { alumProfiles, enrollments, events } from "@/lib/db/schema";
import { authAdmin } from "@/lib/auth/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { dateString, todayIn } from "@/lib/time";
import type { ActionResult } from "@/lib/action-result";
import { alumProfileSchema, profileSchema, type AlumProfileInput, type ProfileInput } from "@/lib/schemas";
import { amIAlum } from "@/lib/data";
import { done, fail, parse } from "./_helpers";

/**
 * One save updates the profile on every ACTIVE enrollment; past events keep
 * the details from the time (doc §10).
 */
export async function saveProfile(values: ProfileInput): Promise<ActionResult> {
  const me = await getCurrentUser();
  if (!me) return fail("Please sign in again.");
  const v = parse(profileSchema, values);
  if ("error" in v) return fail(v.error);

  const rows = await db
    .select({ id: enrollments.id, individualExpiry: enrollments.individualExpiry, accessExpiry: events.accessExpiry, timeZone: events.timeZone })
    .from(enrollments)
    .innerJoin(events, eq(events.id, enrollments.eventId))
    .where(and(eq(enrollments.userId, me.id), eq(enrollments.status, "active")));
  const open = rows.filter((r) => todayIn(r.timeZone) <= (dateString(r.individualExpiry) ?? dateString(r.accessExpiry)!));
  if (!open.length) return fail("All your events have ended, so your profile can no longer be changed.");

  await db
    .update(enrollments)
    .set({
      displayName: v.data.displayName,
      title: v.data.title || null,
      organization: v.data.organization || null,
      linkedin: v.data.linkedin || null,
    })
    .where(inArray(enrollments.id, open.map((r) => r.id)));
  await authAdmin.updateUser(me.id, { name: v.data.displayName });
  return done();
}

/** Alum directory details. Unlike the event profile, these stay editable after every program has ended. */
export async function saveAlumProfile(values: AlumProfileInput): Promise<ActionResult> {
  const me = await getCurrentUser();
  if (!me) return fail("Please sign in again.");
  if (!(await amIAlum())) return fail("Only HERS alums can fill this in.");
  const v = parse(alumProfileSchema, values);
  if ("error" in v) return fail(v.error);
  const row = {
    currentInstitution: v.data.currentInstitution || null,
    cohortYear: v.data.cohortYear ? Number(v.data.cohortYear) : null,
    cohortInstitution: v.data.cohortInstitution || null,
    contactEmail: v.data.contactEmail || null,
  };
  await db.insert(alumProfiles).values({ userId: me.id, ...row, updatedBy: me.id }).onConflictDoUpdate({ target: alumProfiles.userId, set: { ...row, updatedBy: me.id } });
  return done();
}
