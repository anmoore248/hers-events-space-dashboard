import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { AttendeeGuide, StaffGuide } from "@/components/help-guide";
import { getSettings, requireStaffPage } from "@/lib/data";

export const metadata: Metadata = { title: "How to use" };

export default async function StaffHelpPage() {
  await requireStaffPage();
  const { helpEmail } = await getSettings();
  return (
    <div className="max-w-3xl">
      <PageTitle title="How to use HERS Events" description="The staff guide, in the order you'll usually need it. Select a heading to open it." />
      <StaffGuide />
      <h2 className="mb-1 mt-10 text-lg font-bold text-primary">What attendees are told</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Attendees see this guide on their own How to use page; only alums get the alum section. Handy when answering their questions.
      </p>
      <AttendeeGuide helpEmail={helpEmail} alum linkPages={false} />
    </div>
  );
}
