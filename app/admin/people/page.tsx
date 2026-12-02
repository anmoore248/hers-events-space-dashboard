import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { PeopleDirectory } from "@/components/staff/people-directory";
import { AddPersonDialog } from "@/components/staff/person-editors";
import { getAllPeople, getEventOptions, requireStaffPage } from "@/lib/data";

export const metadata: Metadata = { title: "Directory" };

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requireStaffPage();
  const [{ id }, people, events] = await Promise.all([searchParams, getAllPeople(), getEventOptions()]);
  return (
    <div className="max-w-6xl">
      <PageTitle
        title="Directory"
        description="Everyone across all events: staff, attendees, alums, and guests who haven't made an account yet."
        action={<AddPersonDialog events={events} />}
      />
      <PeopleDirectory people={people} events={events} initialId={id} />
    </div>
  );
}
