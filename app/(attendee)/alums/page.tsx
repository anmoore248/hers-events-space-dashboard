import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlumList } from "@/components/attendee/alum-list";
import { getAlumDirectory } from "@/lib/data";

export const metadata: Metadata = { title: "Alum Directory" };

/** For alums. Staff see alums (with more detail) on the People page. */
export default async function AlumsPage() {
  const alums = await getAlumDirectory();
  if (!alums) redirect("/dashboard");
  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mx-auto mb-5 max-w-3xl">
        <h1 className="text-2xl font-bold text-primary">Alum Directory</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fellow HERS alums. Only alums and HERS staff can see this page. To change how you appear, edit your{" "}
          <Link href="/profile#alum" className="text-primary underline">Alum Details</Link>.
        </p>
      </div>
      <AlumList alums={alums} />
    </div>
  );
}
