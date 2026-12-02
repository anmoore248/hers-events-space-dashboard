import type { Metadata } from "next";
import Link from "next/link";
import { AttendeeGuide } from "@/components/help-guide";
import { amIAlum, getCurrentUser, getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "How to Use" };

/** The attendee guide. Alums get the alum section; staff (in the attendee view) see all of it. */
export default async function HelpPage() {
  const me = await getCurrentUser();
  const staff = me?.role === "staff";
  const [{ helpEmail }, alum] = await Promise.all([getSettings(), amIAlum()]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-primary">How to Use HERS Events</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">Everything you can do here. Select a heading to open it.</p>
      {staff && (
        <p className="mb-4 rounded-md bg-hers-panel px-3 py-2 text-xs text-primary">
          This is the attendee guide, with the alum section every alum sees. The staff guide is under{" "}
          <Link href="/admin/help" className="font-semibold underline">How to Use</Link> on the staff pages.
        </p>
      )}
      <AttendeeGuide helpEmail={helpEmail} alum={alum || staff} />
    </div>
  );
}
