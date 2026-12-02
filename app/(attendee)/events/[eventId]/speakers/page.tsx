import { redirect } from "next/navigation";

/** Speakers are listed in the Directory now; old links land there. */
export default async function SpeakersPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  redirect(`/events/${eventId}/directory`);
}
