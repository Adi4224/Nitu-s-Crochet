import { FloralSprig } from "./decor";

type Props = {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "center" | "left";
  as?: "h1" | "h2";
  /** Lets a <section aria-labelledby="..."> point at this heading. */
  id?: string;
};

export function SectionHeading({ eyebrow, title, intro, align = "center", as: Tag = "h2", id }: Props) {
  const centered = align === "center";
  return (
    <div className={`mb-10 ${centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      {eyebrow && (
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-sage-deep">{eyebrow}</p>
      )}
      <Tag id={id} className="font-serif text-3xl leading-tight text-ink sm:text-4xl">{title}</Tag>
      <FloralSprig className={`mt-3 h-6 w-24 ${centered ? "mx-auto" : ""}`} />
      {intro && <p className="mt-4 text-base leading-relaxed text-muted">{intro}</p>}
    </div>
  );
}
