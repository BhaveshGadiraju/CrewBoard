import type { Metadata } from "next";
import { createCommunity } from "@/app/actions/crew";
import { PageHeader } from "@/components/shared/bits";
import { ActionForm, SelectField, SubmitButton, TextArea, TextField } from "@/components/ui/form";
import { requireProfile } from "@/lib/data";
import { Page } from "@/components/motion/page";

export const metadata: Metadata = { title: "Create a community" };

export default async function NewCommunity() {
  await requireProfile();
  return (
    <Page>
      <PageHeader title="Create a community">
        You&rsquo;ll be its first admin and approve who joins.
      </PageHeader>
      <ActionForm action={createCommunity} className="max-w-xl gap-6">
        <TextField name="name" label="Name" maxLength={120} placeholder="Riverside Film Club" />
        <TextField
          name="slug"
          label="Web address"
          maxLength={63}
          placeholder="riverside-film"
          autoCapitalize="none"
          hint="Lowercase letters, numbers and hyphens. This becomes your invite link."
        />
        <SelectField name="kind" label="Type" defaultValue="organization">
          <option value="organization">Club, group or organization</option>
          <option value="university">University</option>
        </SelectField>
        <TextArea
          name="description"
          label="What brings people here?"
          optional
          rows={3}
          maxLength={500}
        />
        <label className="flex items-start gap-3">
          <input type="checkbox" name="listed" className="mt-0.5 size-5 accent-primary" />
          <span>
            <span className="block font-semibold">List it on the Communities page</span>
            <span className="block text-sm text-muted">
              Anyone signed in can see its name, description and size. You still approve who joins.
              Leave this off to share only by link.
            </span>
          </span>
        </label>
        <SubmitButton className="justify-self-start">Create community</SubmitButton>
      </ActionForm>
    </Page>
  );
}
