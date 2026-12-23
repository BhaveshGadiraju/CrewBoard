import { ActionForm, SkillPicker, SubmitButton, TextArea, TextField } from "@/components/ui/form";
import { getSkills } from "@/lib/data";
import type { FormAction } from "@/lib/result";

type Current = {
  name: string;
  headline: string | null;
  bio: string | null;
  links: { url: string }[];
  skills: { kind: string; skill: { id: string } }[];
};

export async function ProfileForm({
  action,
  submit,
  profile,
}: {
  action: FormAction;
  submit: string;
  profile?: Current;
}) {
  const skills = await getSkills();
  const chosen = (kind: string) =>
    profile?.skills.filter((row) => row.kind === kind).map((row) => row.skill.id) ?? [];
  return (
    <ActionForm action={action} className="gap-7">
      <TextField
        name="name"
        label="Name"
        autoComplete="name"
        maxLength={80}
        defaultValue={profile?.name}
      />
      <TextField
        name="headline"
        label="One line about you"
        optional
        maxLength={100}
        hint="For example: Second-year designer who loves film."
        defaultValue={profile?.headline ?? ""}
      />
      <TextArea
        name="bio"
        label="About"
        optional
        maxLength={500}
        defaultValue={profile?.bio ?? ""}
      />
      <SkillPicker
        name="skills"
        label="Skills you can offer"
        hint="We use these to suggest requests."
        options={skills}
        selected={chosen("skill")}
      />
      <SkillPicker
        name="interests"
        label="Things you'd like to try"
        options={skills}
        selected={chosen("interest")}
      />
      <TextArea
        name="links"
        label="Links"
        optional
        rows={3}
        hint="Portfolio, GitHub or anything else. One per line, starting with https://."
        defaultValue={profile?.links.map((link) => link.url).join("\n")}
      />
      <SubmitButton className="justify-self-start">{submit}</SubmitButton>
    </ActionForm>
  );
}
