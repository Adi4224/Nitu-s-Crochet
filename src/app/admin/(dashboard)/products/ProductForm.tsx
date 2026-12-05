"use client";
/*
  The product details form, used on both "Add product" and "Edit product".
  The server re-checks everything; the browser checks here are only to
  help Nitu spot mistakes before saving.
*/
import { useActionState, useId } from "react";
import type { ActionResult } from "@/lib/admin/action-result";
import { initialActionResult } from "@/lib/admin/action-result";
import type { Category, Product } from "@/lib/types";
import { FieldError, FormAlert, inputClass, labelClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";

type Props = {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  categories: Category[];
  product?: Product; // missing when creating a new product
  submitLabel: string;
};

export function ProductForm({ action, categories, product, submitLabel }: Props) {
  const [state, formAction] = useActionState(action, initialActionResult);
  const id = useId();
  const err = state.fieldErrors ?? {};

  // The values to show: what was just typed (after an error) or what's saved.
  const saved: Record<string, string> = product
    ? {
        name: product.name,
        slug: product.slug,
        description: product.description,
        price_bdt: String(product.priceBdt),
        category_id: product.categoryId ?? "",
        estimated_days: String(product.estimatedDays),
        is_visible: product.isVisible ? "on" : "",
        is_featured: product.isFeatured ? "on" : "",
        is_placeholder: product.isPlaceholder ? "on" : "",
      }
    : { estimated_days: "7" };
  const value = (field: string) => state.values?.[field] ?? saved[field] ?? "";

  // Accessibility helper: connects each input to its error message.
  const describe = (field: string) => ({
    "aria-invalid": Boolean(err[field]),
    "aria-describedby": err[field] ? `${id}-${field}-error` : undefined,
  });

  // React resets a form after its action runs. Text boxes reset to the
  // values we pass back, but dropdowns and checkboxes reset to what they
  // were when the page FIRST loaded. Changing the `key` rebuilds the form
  // from scratch with the latest values, so nothing Nitu chose is lost.
  const formKey = state.values ? JSON.stringify(state.values) : "initial";

  return (
    <form key={formKey} action={formAction} className="space-y-5" noValidate>
      <FormAlert ok={state.ok} message={state.message} />

      <div>
        <label htmlFor={`${id}-name`} className={labelClass}>
          Product name
        </label>
        <input id={`${id}-name`} name="name" required maxLength={120} defaultValue={value("name")} className={inputClass} {...describe("name")} />
        <FieldError id={`${id}-name-error`} message={err.name} />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-price`} className={labelClass}>
            Price (BDT)
          </label>
          <input
            id={`${id}-price`}
            name="price_bdt"
            inputMode="decimal"
            required
            placeholder="e.g. 1200"
            defaultValue={value("price_bdt")}
            className={inputClass}
            {...describe("price_bdt")}
          />
          <FieldError id={`${id}-price_bdt-error`} message={err.price_bdt} />
        </div>
        <div>
          <label htmlFor={`${id}-days`} className={labelClass}>
            Production time (days)
          </label>
          <input
            id={`${id}-days`}
            name="estimated_days"
            type="number"
            inputMode="numeric"
            min={1}
            max={365}
            required
            defaultValue={value("estimated_days")}
            className={inputClass}
            {...describe("estimated_days")}
          />
          <FieldError id={`${id}-estimated_days-error`} message={err.estimated_days} />
        </div>
        <div>
          <label htmlFor={`${id}-category`} className={labelClass}>
            Category
          </label>
          <select id={`${id}-category`} name="category_id" defaultValue={value("category_id")} className={inputClass} {...describe("category_id")}>
            <option value="">— None (uncategorised) —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <FieldError id={`${id}-category_id-error`} message={err.category_id} />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-description`} className={labelClass}>
          Description
        </label>
        <textarea
          id={`${id}-description`}
          name="description"
          rows={6}
          maxLength={5000}
          placeholder="Size, colours, yarn, care instructions…"
          defaultValue={value("description")}
          className={inputClass}
          {...describe("description")}
        />
        <FieldError id={`${id}-description-error`} message={err.description} />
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
          className={inputClass}
          aria-describedby={`${id}-slug-help${err.slug ? ` ${id}-slug-error` : ""}`}
          aria-invalid={Boolean(err.slug)}
        />
        <p id={`${id}-slug-help`} className="mt-1 text-xs text-muted">
          The product&apos;s link: /products/<strong>this-part</strong>. Changing it breaks links you&apos;ve already shared.
        </p>
        <FieldError id={`${id}-slug-error`} message={err.slug} />
      </div>

      <fieldset className="space-y-3 rounded-2xl bg-cream/60 p-4">
        <legend className="sr-only">Settings</legend>
        <Checkbox name="is_visible" label="Visible on the shop" hint="Off = hidden from customers." defaultChecked={value("is_visible") === "on"} />
        <Checkbox name="is_featured" label="Featured on the homepage" hint="Only shows if the product is also visible." defaultChecked={value("is_featured") === "on"} />
        <Checkbox name="is_placeholder" label="Sample listing" hint="Shows a “Sample” label. Untick once it's your real product." defaultChecked={value("is_placeholder") === "on"} />
      </fieldset>

      <SubmitButton className="w-full sm:w-auto">{submitLabel}</SubmitButton>
    </form>
  );
}

function Checkbox({ name, label, hint, defaultChecked }: { name: string; label: string; hint: string; defaultChecked: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-sage-deep)]" />
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
    </label>
  );
}
