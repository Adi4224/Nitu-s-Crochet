import type { Metadata } from "next";
import { ContactOptions } from "@/components/contact/ContactOptions";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PlaceholderNote } from "@/components/ui/PlaceholderNote";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${siteConfig.name}.`,
};

/*
  CONTACT  ( /contact )
  Links come from src/lib/site-config.ts. Until real details are added there,
  each option shows "Coming soon".
*/
export default function ContactPage() {
  const nothingConfigured = Object.values(siteConfig.contact).every((v) => !v);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow="Contact"
        title="Let's talk crochet"
        intro="Have a question about a piece, or an idea for something custom? Reach out through any of the options below."
      />
      <ContactOptions />
      {nothingConfigured && (
        <div className="mt-8 text-center">
          <PlaceholderNote>Contact details haven&apos;t been added yet.</PlaceholderNote>
        </div>
      )}
      <p className="mx-auto mt-10 max-w-xl text-center text-sm text-muted">
        Interested in a specific piece? Use the <strong>Enquire</strong> button on its product page. Submitting an
        enquiry does not confirm an order — Nitu will contact you if she can accommodate your request.
      </p>
    </div>
  );
}
