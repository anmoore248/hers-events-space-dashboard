import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AttendeeGuide } from "@/components/help-guide";
import { amIAlum, getCurrentUser, getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "How to use" };

/** Attendees (and alums) get their guide; staff are sent to the staff guide. */
export default async function HelpPage() {
  const me = await getCurrentUser();
  if (me?.role === "staff") redirect("/admin/help");
  const [{ helpEmail }, alum] = await Promise.all([getSettings(), amIAlum()]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-primary">How to use HERS Events</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">Everything you can do here. Select a heading to open it.</p>
      <AttendeeGuide helpEmail={helpEmail} alum={alum} />
    </div>
  );
}
