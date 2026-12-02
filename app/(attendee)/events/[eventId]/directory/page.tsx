import { DirectoryList } from "@/components/attendee/directory-list";
import { getDirectory, getSpeakers } from "@/lib/data";

/** Speakers and participants together; each is labelled. */
export default async function DirectoryPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const [people, speakers] = await Promise.all([getDirectory(eventId), getSpeakers(eventId)]);
  return <DirectoryList eventId={eventId} people={people} speakers={speakers} />;
}
