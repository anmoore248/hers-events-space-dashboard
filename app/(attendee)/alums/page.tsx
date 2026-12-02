import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlumniList } from "@/components/attendee/alumni-list";
import { getAlumniDirectory } from "@/lib/data";

export const metadata: Metadata = { title: "Alumni directory" };

/** For alums. Staff use the same list at /admin/alumni. */
export default async function AlumniPage() {
  const alumni = await getAlumniDirectory();
  if (!alumni) redirect("/dashboard");
  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mx-auto mb-5 max-w-3xl">
        <h1 className="text-2xl font-bold text-primary">Alumni directory</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fellow HERS alums. Only alums and HERS staff can see this page. To change how you appear, edit your{" "}
          <Link href="/profile#alum" className="text-primary underline">alum details</Link>.
        </p>
      </div>
      <AlumniList alumni={alumni} />
    </div>
  );
}
