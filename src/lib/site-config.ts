/*
  SITE CONFIGURATION
  ------------------
  Business name, tagline and contact details live in ONE place.
  Everything is a placeholder until Nitu confirms it.

  Contact values are deliberately `null`: we never invent phone numbers,
  emails or social accounts. When a value is null, the site shows
  "coming soon" instead of a broken link.
*/

export const siteConfig = {
  name: "Nitu's Crochet",
  tagline: "Little stitches, lots of love.",
  description:
    "Handmade crochet flowers, plushies, bags and gifts, made to order in Bangladesh.",
  location: "Bangladesh",

  contact: {
    /** International format without "+" or spaces, e.g. "8801XXXXXXXXX". */
    whatsappNumber: null as string | null,
    /** Facebook page username, used for https://m.me/<username> */
    messengerUsername: null as string | null,
    email: null as string | null,
  },

  social: {
    facebookUrl: null as string | null,
    instagramUrl: null as string | null,
  },
};

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/catalogue", label: "Catalogue" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
