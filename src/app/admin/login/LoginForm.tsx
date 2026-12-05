"use client";
/*
  Client Component so we can show a "Signing in…" state and error messages
  without a full page reload. The actual sign-in happens in the signIn
  Server Action on the server.
*/
import { useActionState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { signIn, type SignInState } from "../actions";

const initialState: SignInState = { error: null, email: "" };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  const inputClass =
    "mt-1 block w-full rounded-xl border border-linen bg-surface px-4 py-3 text-base text-ink focus:border-rose-deep focus:outline-none";

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.error && (
        <p role="alert" className="rounded-xl bg-blush px-4 py-3 text-sm font-semibold text-rose-deep">
          {state.error}
        </p>
      )}
      <div>
        <label htmlFor="email" className="text-sm font-semibold text-ink">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.email} className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-semibold text-ink">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-deep px-6 py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-rose-deeper disabled:opacity-70"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogIn className="h-4 w-4" aria-hidden="true" />}
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
