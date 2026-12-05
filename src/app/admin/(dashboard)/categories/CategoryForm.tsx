"use client";
/*
  One form used for both "Add category" and "Edit category".
  The slug (web address) is optional: leave it blank and the server makes
  one from the name.
*/
import { useActionState, useId } from "react";
import type { ActionResult } from "@/lib/admin/action-result";
import { initialActionResult } from "@/lib/admin/action-result";
import { FieldError, FormAlert, inputClass, labelClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";

type Props = {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  defaults?: { name: string; slug: string; description: string };
  submitLabel: string;
};

export function CategoryForm({ action, defaults, submitLabel }: Props) {
  const [state, formAction] = useActionState(action, initialActionResult);
  const id = useId();
  // After an error, refill with what was typed; otherwise use the saved values.
  const value = (field: "name" | "slug" | "description") => state.values?.[field] ?? defaults?.[field] ?? "";
  const err = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormAlert ok={state.ok} message={state.message} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>
            Name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            required
            maxLength={80}
            defaultValue={value("name")}
            aria-invalid={!!err.name}
            aria-describedby={err.name ? `${id}-name-error` : undefined}
            className={inputClass}
          />
          <FieldError id={`${id}-name-error`} message={err.name} />
        </div>
        <div>
          <label htmlFor={`${id}-slug`} className={labelClass}>
            Web address <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id={`${id}-slug`}
            name="slug"
            maxLength={80}
            placeholder="made from the name"
            defaultValue={value("slug")}
            aria-invalid={!!err.slug}
            aria-describedby={`${id}-slug-help${err.slug ? ` ${id}-slug-error` : ""}`}
            className={inputClass}
          />
          <p id={`${id}-slug-help`} className="mt-1 text-xs text-muted">
            Used in links like /catalogue?category=<strong>this-part</strong>
          </p>
          <FieldError id={`${id}-slug-error`} message={err.slug} />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-description`} className={labelClass}>
          Short description <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id={`${id}-description`}
          name="description"
          maxLength={500}
          defaultValue={value("description")}
          aria-invalid={!!err.description}
          className={inputClass}
        />
        <FieldError id={`${id}-description-error`} message={err.description} />
      </div>
      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}
