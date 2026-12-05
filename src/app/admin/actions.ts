"use server";
/*
  SERVER ACTIONS for signing in and out.
  "use server" means these functions only ever run on the server, even
  though a form in the browser triggers them. The browser never sees the
  code or talks to the database directly.
*/
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type SignInState = { error: string | null; email: string };

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  // 1. Validate input on the server (never trust what the browser sends).
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return { error: "Please enter a valid email address.", email };
  }
  if (password.length < 1 || password.length > 200) {
    return { error: "Please enter your password.", email };
  }

  // 2. Ask Supabase to check the password. On success it sets the session cookie.
  //    (Supabase Auth also rate-limits repeated attempts.)
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    // Same message whether the email or the password was wrong, so attackers
    // can't use this form to discover which emails have accounts.
    return { error: "Email or password is incorrect.", email };
  }

  // 3. A valid login isn't enough — the account must be an admin.
  const { data: admin } = await supabase.from("admins").select("id").eq("user_id", data.user.id).maybeSingle();
  if (!admin) {
    await supabase.auth.signOut();
    return { error: "This account does not have access to the dashboard.", email };
  }

  // 4. Success. redirect() must be called outside try/catch blocks.
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
