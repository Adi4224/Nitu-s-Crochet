"use client";
/*
  Shown if something goes wrong while loading a storefront page
  (for example, the database can't be reached). Error boundaries must be
  Client Components so the "Try again" button can work.
*/
import { ButtonLink } from "@/components/ui/ButtonLink";

export default function SiteError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-3xl text-ink">Something went wrong</h1>
      <p className="mt-4 text-muted">We couldn&apos;t load this page just now. Please try again in a moment.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full bg-rose-deep px-6 py-3 text-sm font-semibold text-on-accent hover:bg-rose-deeper"
        >
          Try again
        </button>
        <ButtonLink href="/" variant="secondary">
          Go home
        </ButtonLink>
      </div>
    </div>
  );
}
