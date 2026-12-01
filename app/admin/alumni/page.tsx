import type { Metadata } from "next";
import { AlumniList } from "@/components/attendee/alumni-list";
import { PageTitle } from "@/components/page-title";
import { getAlumniDirectory, requireStaffPage } from "@/lib/data";

export const metadata: Metadata = { title: "Alumni" };

export default async function StaffAlumniPage() {
  await requireStaffPage();
  const alumni = (await getAlumniDirectory()) ?? [];
  return (
    <div className="max-w-6xl">
      <PageTitle
        title="Alumni"
        description={<>Everyone marked as an alum on an event&rsquo;s Attendees tab. Alums fill in their institution, cohort and contact email on their profile. This is the same list alums see.</>}
      />
      <div className="[&>div]:mx-0">
        <AlumniList alumni={alumni} />
      </div>
    </div>
  );
}
