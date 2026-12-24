"use client";

import {
  createContext,
  use,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type ComponentProps,
  type ReactNode,
} from "react";
import { unstable_rethrow } from "next/navigation";
import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import { throwConfetti } from "@/components/motion/fireflies";
import { Button, type ButtonVariant } from "@/components/ui/button";
import type { ActionResult, FormAction } from "@/lib/result";
import { cn } from "@/lib/utils";

const FormState = createContext<{ pending: boolean; fields: Record<string, string> }>({
  pending: false,
  fields: {},
});

const offline: ActionResult = {
  ok: false,
  code: "INTERNAL",
  message: "We couldn't reach Crewboard. Check your connection and try again.",
};

/** Runs a server action, keeps what was typed after an error and announces the outcome. */
function useAction(action: FormAction) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  function submit(data: FormData, after?: (result: ActionResult) => void) {
    start(async () => {
      let outcome: ActionResult;
      try {
        outcome = await action(data);
      } catch (error) {
        unstable_rethrow(error);
        outcome = offline;
      }
      setResult(outcome);
      after?.(outcome);
    });
  }
  return { result, pending, submit };
}

export function Notice({ result }: { result: ActionResult | null }) {
  return (
    <div role={result?.ok === false ? "alert" : "status"} className="empty:hidden">
      {result?.message && (
        <p
          className={cn(
            "flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm motion-safe:animate-pop",
            result.ok ? "bg-tint" : "bg-destructive/10 text-destructive",
          )}
        >
          {result.ok ? (
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          ) : (
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          )}
          {result.message}
        </p>
      )}
    </div>
  );
}

export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
}: {
  action: FormAction;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const { result, pending, submit } = useAction(action);
  const fields = result?.ok === false ? (result.fields ?? {}) : {};
  return (
    <form
      // Only matters if this is sent before the page is ready: keeps what was typed out of the URL.
      method="post"
      noValidate
      className={cn("grid gap-5", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (pending) return;
        submit(new FormData(form), (outcome) => {
          if (outcome.ok) {
            if (resetOnSuccess) form.reset();
            return;
          }
          const invalid = Object.keys(outcome.fields ?? {});
          requestAnimationFrame(() => {
            for (const element of form.querySelectorAll<HTMLElement>("[data-field]")) {
              if (invalid.includes(element.dataset.field ?? "")) return element.focus();
            }
          });
        });
      }}
    >
      <FormState value={{ pending, fields }}>
        {children}
        <Notice result={result} />
      </FormState>
    </form>
  );
}

export function SubmitButton({
  children,
  variant,
  className,
}: {
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
}) {
  const { pending } = use(FormState);
  return (
    <Button type="submit" variant={variant} disabled={pending} className={className}>
      {pending && <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />}
      {children}
    </Button>
  );
}

const control =
  "w-full rounded-xl border-2 border-input/70 bg-card px-3 py-2.5 text-base text-foreground motion-safe:transition-[border-color,box-shadow] hover:border-primary focus:border-primary focus:shadow-[0_0_0_4px_var(--tint)] aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive";

function useField(name: string, hint?: string) {
  const id = useId();
  const error = use(FormState).fields[name];
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return {
    id,
    error,
    props: {
      id,
      "data-field": name,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": described || undefined,
    },
  };
}

function Shell({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

type FieldProps = { name: string; label: string; hint?: string; optional?: boolean };

export function TextField({
  label,
  hint,
  optional,
  className,
  ...props
}: FieldProps & Omit<ComponentProps<"input">, "name">) {
  const field = useField(props.name, hint);
  return (
    <Shell id={field.id} label={label} hint={hint} error={field.error} optional={optional}>
      <input {...props} {...field.props} className={cn(control, className)} />
    </Shell>
  );
}

export function TextArea({
  label,
  hint,
  optional,
  className,
  ...props
}: FieldProps & Omit<ComponentProps<"textarea">, "name">) {
  const field = useField(props.name, hint);
  return (
    <Shell id={field.id} label={label} hint={hint} error={field.error} optional={optional}>
      <textarea rows={4} {...props} {...field.props} className={cn(control, className)} />
    </Shell>
  );
}

export function SelectField({
  label,
  hint,
  optional,
  className,
  children,
  ...props
}: FieldProps & Omit<ComponentProps<"select">, "name">) {
  const field = useField(props.name, hint);
  return (
    <Shell id={field.id} label={label} hint={hint} error={field.error} optional={optional}>
      <select {...props} {...field.props} className={cn(control, "min-h-11", className)}>
        {children}
      </select>
    </Shell>
  );
}

const never = () => () => {};
/** False on the server and during hydration, so local time never causes a mismatch. */
function useMounted() {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}

function toLocalInput(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** Picks a time in the person's own zone and submits it with an offset. */
export function DeadlineField({
  name,
  label,
  defaultValue,
}: FieldProps & { defaultValue?: string }) {
  const field = useField(name);
  const mounted = useMounted();
  const [iso, setIso] = useState(defaultValue ?? "");
  return (
    <Shell id={field.id} label={label} error={field.error}>
      <input type="hidden" name={name} value={iso} />
      <input
        {...field.props}
        key={String(mounted)}
        type="datetime-local"
        defaultValue={mounted && defaultValue ? toLocalInput(defaultValue) : ""}
        onChange={(event) =>
          setIso(event.target.value ? new Date(event.target.value).toISOString() : "")
        }
        className={control}
      />
    </Shell>
  );
}

export function LocalTime({ iso, dateOnly = false }: { iso: string; dateOnly?: boolean }) {
  const mounted = useMounted();
  const format = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: dateOnly ? undefined : "short",
    timeZone: mounted ? undefined : "UTC",
  });
  return <time dateTime={iso}>{format.format(new Date(iso))}</time>;
}

export function SkillPicker({
  name,
  label,
  hint,
  options,
  selected = [],
}: FieldProps & { options: { id: string; name: string }[]; selected?: string[] }) {
  const field = useField(name, hint);
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState(new Set(selected));
  const needle = query.trim().toLowerCase();
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1.5 text-sm font-semibold">
        {label}
        <span className="font-normal text-muted"> (optional, {chosen.size} chosen)</span>
      </legend>
      <input
        {...field.props}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
        aria-label={`Filter ${label.toLowerCase()}`}
        placeholder="Type to narrow the list"
        className={control}
      />
      <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto p-1">
        {options.map((option) => (
          <label
            key={option.id}
            hidden={!option.name.includes(needle) && !chosen.has(option.id)}
            className="flex min-h-9 items-center gap-1.5 rounded-full border-2 border-input bg-card px-3 text-sm font-medium select-none hover:border-primary hover:bg-tint has-checked:border-ink has-checked:bg-sun has-checked:font-semibold has-checked:text-ink motion-safe:transition-[background-color,scale] motion-safe:duration-200 motion-safe:ease-spring motion-safe:active:scale-90 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring [&[hidden]]:hidden"
          >
            <input
              type="checkbox"
              name={`${name}[]`}
              value={option.id}
              checked={chosen.has(option.id)}
              onChange={(event) => {
                const next = new Set(chosen);
                if (event.target.checked) next.add(option.id);
                else next.delete(option.id);
                setChosen(next);
              }}
              className="sr-only"
            />
            {chosen.has(option.id) && (
              <Check aria-hidden="true" className="size-3.5 motion-safe:animate-pop" />
            )}
            {option.name}
          </label>
        ))}
      </div>
      {hint && (
        <p id={`${field.id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {field.error && (
        <p id={`${field.id}-error`} className="text-sm font-medium text-destructive">
          {field.error}
        </p>
      )}
    </fieldset>
  );
}

/** A single-click action, with an optional confirmation for anything hard to undo. */
export function ActionButton({
  action,
  values,
  children,
  variant = "secondary",
  className,
  confirm,
  label,
  party = false,
}: {
  action: FormAction;
  values: Record<string, string>;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  confirm?: { title: string; body: string; action: string };
  label?: string;
  /** Throws confetti when it works. */
  party?: boolean;
}) {
  const { result, pending, submit } = useAction(action);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  function go() {
    const data = new FormData();
    for (const [key, value] of Object.entries(values)) data.set(key, value);
    submit(data, (outcome) => {
      dialog.current?.close();
      if (party && outcome.ok) throwConfetti();
    });
  }
  return (
    <>
      <Button
        variant={variant}
        className={className}
        disabled={pending}
        aria-label={label}
        onClick={() => (confirm ? dialog.current?.showModal() : go())}
      >
        {pending && !confirm && (
          <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
        )}
        {children}
      </Button>
      {result?.ok === false && <Notice result={result} />}
      {confirm && (
        <dialog
          ref={dialog}
          aria-labelledby={titleId}
          className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-card bg-card p-6 text-foreground shadow-sm"
        >
          <h2 id={titleId} className="font-display text-xl">
            {confirm.title}
          </h2>
          <p className="mt-2 text-muted">{confirm.body}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => dialog.current?.close()}>
              Go back
            </Button>
            <Button
              variant={variant === "primary" ? "primary" : "destructive"}
              disabled={pending}
              onClick={go}
            >
              {confirm.action}
            </Button>
          </div>
        </dialog>
      )}
    </>
  );
}

export function CopyLink({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="secondary"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(new URL(path, location.origin).href);
          setCopied(true);
        } catch {
          setCopied(false);
        }
      }}
    >
      <span aria-live="polite">{copied ? "Link copied" : "Copy invite link"}</span>
    </Button>
  );
}
