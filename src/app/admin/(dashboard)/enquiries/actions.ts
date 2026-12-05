"use server";
/*
  ENQUIRY STATUS — admin only. Changing a status never contacts the
  customer automatically; Nitu always does that herself.
*/
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/types";
import { UUID_PATTERN } from "@/lib/admin/action-result";

/** Returns an error message, or nothing on success. */
export async function updateEnquiryStatus(id: string, status: EnquiryStatus): Promise<string | void> {
  await requireAdmin();
  if (!UUID_PATTERN.test(id)) return "Unknown enquiry.";
  if (!ENQUIRY_STATUSES.includes(status)) return "Unknown status.";

  const supabase = await createClient();
  const { data, error } = await supabase.from("enquiries").update({ status }).eq("id", id).select("id");
  if (error) return `Could not update the status: ${error.message}`;
  if (!data.length) return "This enquiry no longer exists.";

  // Enquiries aren't cached, so we just re-render the current page.
  refresh();
}

/**
 * Permanently deletes an enquiry — meant for spam or test messages.
 * For real enquiries, setting the status to "Closed" keeps a record instead.
 */
export async function deleteEnquiry(id: string): Promise<string | void> {
  await requireAdmin();
  if (!UUID_PATTERN.test(id)) return "Unknown enquiry.";

  const supabase = await createClient();
  const { error } = await supabase.from("enquiries").delete().eq("id", id);
  if (error) return `Could not delete: ${error.message}`;

  redirect("/admin/enquiries?deleted=1");
}
