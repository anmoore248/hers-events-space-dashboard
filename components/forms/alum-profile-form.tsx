"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/form-field";
import { FormError } from "@/components/form-error";
import { useAction } from "@/hooks/use-action";
import { saveAlumProfile } from "@/lib/actions/profile";
import { alumProfileSchema } from "@/lib/schemas";

type In = z.input<typeof alumProfileSchema>;
type Out = z.output<typeof alumProfileSchema>;

/** What an alum shows in the alumni directory. Always editable, even after every program has ended. */
export function AlumProfileForm({ defaultValues }: { defaultValues: In }) {
  const [saved, setSaved] = React.useState(false);
  const { run, pending, error } = useAction();
  const { register, handleSubmit, formState: { errors } } = useForm<In, unknown, Out>({
    resolver: zodResolver(alumProfileSchema),
    defaultValues,
  });

  async function onSubmit(values: Out) {
    const res = await run(() => saveAlumProfile(values));
    if (res.ok) setSaved(true);
  }

  return (
    <form noValidate onChange={() => setSaved(false)} onSubmit={handleSubmit(onSubmit)}>
      <fieldset disabled={pending} className="grid gap-4">
        <FormField label="Current institution" htmlFor="currentInstitution">
          <Input id="currentInstitution" autoComplete="organization" {...register("currentInstitution")} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
          <FormField label="HERS cohort year" htmlFor="cohortYear" error={errors.cohortYear?.message}>
            <Input id="cohortYear" inputMode="numeric" maxLength={4} placeholder="2024" {...register("cohortYear")} />
          </FormField>
          <FormField label="Institution during your cohort" htmlFor="cohortInstitution">
            <Input id="cohortInstitution" {...register("cohortInstitution")} />
          </FormField>
        </div>
        <FormField
          label="Contact email"
          htmlFor="contactEmail"
          error={errors.contactEmail?.message}
          hint="Work or personal. Other alums will see it. Leave it empty to stay unlisted by email."
        >
          <Input id="contactEmail" type="email" autoComplete="email" {...register("contactEmail")} />
        </FormField>
        <FormError message={error} />
        <div className="flex items-center gap-3">
          <Button type="submit">{pending ? "Saving…" : "Save alum details"}</Button>
          <span aria-live="polite" className="text-xs text-muted-foreground">{saved && "Saved to the alumni directory."}</span>
        </div>
      </fieldset>
    </form>
  );
}
