import Link from "next/link";
import type { ComponentProps } from "react";

/*
  A link that looks like a button. We use <Link> (not <button>) because
  these take you to another page — that's what links are for, and it keeps
  them accessible and right-clickable.
*/
const variants = {
  primary: "bg-rose-deep text-on-accent hover:bg-rose-deeper shadow-soft",
  secondary: "bg-ivory text-ink border border-rose/50 hover:border-rose-deep hover:text-rose-deep",
  sage: "bg-sage-deep text-on-accent hover:bg-sage-deeper shadow-soft",
};

type Props = ComponentProps<typeof Link> & { variant?: keyof typeof variants };

export function ButtonLink({ variant = "primary", className = "", ...props }: Props) {
  return (
    <Link
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-wide transition-colors duration-200 ${variants[variant]} ${className}`}
    />
  );
}
