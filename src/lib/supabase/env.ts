/*
  Reads the Supabase settings from environment variables (.env.local locally,
  Vercel project settings in production) and fails with a clear message if
  they're missing, instead of a confusing error deep inside Supabase.

  Note: NEXT_PUBLIC_ variables must be written out in full like this
  (process.env.NEXT_PUBLIC_...) so Next.js can include them at build time.
*/
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Supabase is not configured. Copy .env.example to .env.local, fill in " +
        "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then restart `npm run dev`.",
    );
  }
  return { url, publishableKey };
}
