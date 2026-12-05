import { Mail, MessageCircle, MessagesSquare } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { whatsappLink } from "@/lib/format";

/*
  Contact buttons built from siteConfig. If a channel isn't configured yet
  (value is null), we show it as "coming soon" instead of inventing details.
*/
export function ContactOptions() {
  const { whatsappNumber, messengerUsername, email } = siteConfig.contact;

  const options = [
    {
      label: "WhatsApp",
      icon: MessageCircle,
      href: whatsappLink(whatsappNumber, `Hello! I found ${siteConfig.name} online and have a question.`),
      external: true,
    },
    {
      label: "Facebook Messenger",
      icon: MessagesSquare,
      href: messengerUsername ? `https://m.me/${encodeURIComponent(messengerUsername)}` : null,
      external: true,
    },
    {
      label: "Email",
      icon: Mail,
      href: email ? `mailto:${email}` : null,
      external: false,
    },
  ];

  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {options.map(({ label, icon: Icon, href, external }) => (
        <li key={label}>
          {href ? (
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="flex h-full flex-col items-center gap-3 rounded-3xl bg-surface p-6 text-center shadow-soft transition-shadow hover:shadow-lift"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-light text-sage-deep">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="font-semibold text-ink">{label}</span>
            </a>
          ) : (
            <div className="flex h-full flex-col items-center gap-3 rounded-3xl border border-dashed border-linen bg-ivory p-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream text-muted">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="font-semibold text-ink">{label}</span>
              <span className="text-xs text-muted">Coming soon</span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
