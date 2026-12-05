import type { EnquiryStatus } from "@/lib/types";

/*
  How each enquiry status is shown in the dashboard.
  The order here is the order of the filter tabs and status buttons.
*/
export const ENQUIRY_STATUS_INFO: Record<EnquiryStatus, { label: string; description: string; badgeClass: string }> = {
  new: {
    label: "New",
    description: "Not looked at yet.",
    badgeClass: "bg-rose-deep text-on-accent",
  },
  contacted: {
    label: "Contacted",
    description: "You've been in touch; still discussing.",
    badgeClass: "bg-blush text-rose-deep",
  },
  accepted: {
    label: "Accepted",
    description: "You've agreed to make it.",
    badgeClass: "bg-sage-deep text-on-accent",
  },
  declined: {
    label: "Declined",
    description: "You can't take this one on.",
    badgeClass: "bg-linen text-muted",
  },
  closed: {
    label: "Closed",
    description: "Finished — nothing more to do.",
    badgeClass: "bg-cream text-muted",
  },
};
