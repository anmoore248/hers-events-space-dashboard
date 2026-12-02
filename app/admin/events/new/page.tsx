import type { Metadata } from "next";
import { Breadcrumb } from "@/components/breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { EventForm } from "@/components/staff/event-form";
import { requireStaffPage } from "@/lib/data";

export const metadata: Metadata = { title: "Create Event" };

export default async function NewEventPage() {
  await requireStaffPage();
  return (
    <div className="max-w-2xl">
      <Breadcrumb items={[{ label: "Events", href: "/admin" }, { label: "New Event" }]} />
      <h1 className="mb-5 text-2xl font-bold text-primary">Create Event</h1>
      <Card>
        <CardContent className="pt-5">
          <EventForm mode="create" />
        </CardContent>
      </Card>
    </div>
  );
}
