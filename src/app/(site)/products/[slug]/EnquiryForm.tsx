"use client";
/*
  The customer enquiry form on each product page.
  Client Component so it can show "Sending…", errors next to fields, and a
  thank-you message without reloading. The real checks happen on the server.
*/
import { useActionState, useEffect, useId, useRef } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { initialActionResult } from "@/lib/admin/action-result";
import { formatBdt } from "@/lib/format";
import { submitEnquiry } from "./actions";

type Props = { productId: string; productName: string; priceBdt: number };

const inputClass =
  "mt-1 block w-full rounded-xl border border-linen bg-surface px-4 py-3 text-base text-ink placeholder:text-muted/60 focus:border-rose-deep focus:outline-none aria-[invalid=true]:border-rose-deep";

export function EnquiryForm({ productId, productName, priceBdt }: Props) {
  const [state, formAction, pending] = useActionState(submitEnquiry.bind(null, productId), initialActionResult);
  const id = useId();
  const confirmationRef = useRef<HTMLDivElement>(null);
  const err = state.fieldErrors ?? {};

  // The form is much taller than the thank-you message, so after sending the
  // page would otherwise jump and leave the customer looking at the footer.
  // Bring the confirmation into view and move keyboard focus to it.
  useEffect(() => {
    if (state.ok && confirmationRef.current) {
      confirmationRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      confirmationRef.current.focus({ preventScroll: true });
    }
  }, [state.ok]);
  const value = (field: string) => state.values?.[field] ?? "";
  const describe = (field: string, help?: string) => ({
    "aria-invalid": Boolean(err[field]),
    "aria-describedby": [help, err[field] ? `${id}-${field}-error` : null].filter(Boolean).join(" ") || undefined,
  });

  // After a successful send, replace the form with a clear confirmation.
  if (state.ok) {
    return (
      <div
        ref={confirmationRef}
        tabIndex={-1}
        role="status"
        className="scroll-mt-24 rounded-2xl bg-sage-light p-6 text-center focus:outline-none"
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-sage-deep" aria-hidden="true" />
        <p className="mt-3 font-serif text-xl text-ink">Thank you — your enquiry has been sent!</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          This is not a confirmed order yet. Nitu will review your request and contact you if she can make it for you.
        </p>
      </div>
    );
  }

  return (
    // key: rebuild the form with the submitted values after an error (see ProductForm for why)
    <form key={state.values ? JSON.stringify(state.values) : "initial"} action={formAction} className="space-y-5" noValidate>
      <p className="rounded-2xl bg-ivory p-4 text-sm leading-relaxed text-ink">
        You&apos;re asking about <strong>{productName}</strong> ({formatBdt(priceBdt)}).
      </p>

      {state.message && !state.ok && (
        <p role="alert" className="rounded-xl bg-blush px-4 py-3 text-sm font-semibold text-rose-deep">
          {state.message}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="text-sm font-semibold text-ink">
            Your name <span className="text-rose-deep" aria-hidden="true">*</span>
          </label>
          <input
            id={`${id}-name`}
            name="customer_name"
            autoComplete="name"
            required
            maxLength={100}
            defaultValue={value("customer_name")}
            className={inputClass}
            {...describe("customer_name")}
          />
          <FieldError id={`${id}-customer_name-error`} message={err.customer_name} />
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className="text-sm font-semibold text-ink">
            Phone number <span className="text-rose-deep" aria-hidden="true">*</span>
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            maxLength={30}
            placeholder="e.g. 01712-345678"
            defaultValue={value("phone")}
            className={inputClass}
            {...describe("phone", `${id}-phone-help`)}
          />
          <p id={`${id}-phone-help`} className="mt-1 text-xs text-muted">
            Nitu may contact you on WhatsApp.
          </p>
          <FieldError id={`${id}-phone-error`} message={err.phone} />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-email`} className="text-sm font-semibold text-ink">
          Email <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          defaultValue={value("email")}
          className={inputClass}
          {...describe("email")}
        />
        <FieldError id={`${id}-email-error`} message={err.email} />
      </div>

      <div>
        <label htmlFor={`${id}-message`} className="text-sm font-semibold text-ink">
          Message <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={4}
          maxLength={2000}
          placeholder="Colours, size, when you need it, any questions…"
          defaultValue={value("message")}
          className={inputClass}
          {...describe("message")}
        />
        <FieldError id={`${id}-message-error`} message={err.message} />
      </div>

      {/* Honeypot: hidden from people (and screen readers); bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className="rounded-2xl border border-rose/40 bg-blush/40 px-4 py-3 text-sm leading-relaxed text-ink">
        <strong>Please note:</strong> Submitting an enquiry does not confirm an order. Nitu will contact you if she can
        accommodate your request.
      </p>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-deep px-6 py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-rose-deeper disabled:opacity-70 sm:w-auto"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
        {pending ? "Sending…" : "Send enquiry"}
      </button>
      <p className="text-xs text-muted">
        Your details are only used by Nitu to reply to this enquiry. They are never shown publicly.
      </p>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm font-semibold text-rose-deep">
      {message}
    </p>
  );
}
