import { saveTask } from "@/app/actions/crew";
import {
  ActionForm,
  DeadlineField,
  SelectField,
  SkillPicker,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/ui/form";
import { getMyCommunities, getSkills, type getTask } from "@/lib/data";
import { CATEGORIES, KINDS } from "@/lib/options";

type Task = NonNullable<Awaited<ReturnType<typeof getTask>>>;

export async function TaskForm({ task, communityId }: { task?: Task; communityId?: string }) {
  const [communities, skills] = await Promise.all([getMyCommunities(), getSkills()]);
  return (
    <ActionForm action={saveTask} className="max-w-2xl gap-7">
      {task ? (
        <>
          <input type="hidden" name="taskId" value={task.id} />
          <input type="hidden" name="communityId" value={task.community_id} />
        </>
      ) : (
        <SelectField
          name="communityId"
          label="Community"
          hint="Only its members will see this."
          defaultValue={communityId ?? (communities.length === 1 ? communities[0]?.id : "")}
        >
          <option value="" disabled>
            Choose one
          </option>
          {communities.map((community) => (
            <option key={community.id} value={community.id}>
              {community.name}
            </option>
          ))}
        </SelectField>
      )}
      <TextField
        name="title"
        label="What do you need?"
        placeholder="Poster for Friday's film night"
        maxLength={120}
        defaultValue={task?.title}
      />
      <TextArea
        name="description"
        label="Details"
        rows={7}
        maxLength={5000}
        hint="What it's for, what you have so far and what done looks like."
        defaultValue={task?.description}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField name="category" label="Category" defaultValue={task?.category ?? ""}>
          <option value="" disabled>
            Choose one
          </option>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </SelectField>
        <SelectField name="kind" label="Type" defaultValue={task?.kind ?? "request"}>
          {Object.entries(KINDS).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </SelectField>
        <DeadlineField name="deadline" label="Deadline" defaultValue={task?.deadline} />
        <TextField
          name="needed"
          label="How many people?"
          type="number"
          inputMode="numeric"
          min={1}
          max={20}
          defaultValue={task?.contributors_needed ?? 1}
        />
        <TextField
          name="commitment"
          label="Time needed"
          optional
          maxLength={60}
          placeholder="About 3 hours"
          defaultValue={task?.commitment ?? ""}
        />
        <TextField
          name="reward"
          label="Thank-you or reward"
          optional
          maxLength={200}
          placeholder="Free ticket and credit"
          defaultValue={task?.reward ?? ""}
        />
      </div>
      <SkillPicker
        name="skills"
        label="Helpful skills"
        options={skills}
        selected={task?.skills.map((row) => row.skill.id)}
      />
      <SubmitButton className="justify-self-start">
        {task ? "Save changes" : "Post request"}
      </SubmitButton>
    </ActionForm>
  );
}
