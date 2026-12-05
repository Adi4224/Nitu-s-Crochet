"use server";
/*
  ENQUIRY SUBMISSION (Server Action)
  ----------------------------------
  Runs only on the server. Steps:
   1. Spam check: a hidden "honeypot" field that real people never see.
   2. Validate every field and return friendly messages.
   3. Save through the database function submit_enquiry(), which re-checks
      everything, copies the product's name/price, and applies rate limits.
   4. AFTER replying to the customer, send notifications (lib/notifications).

  Submitting an enquiry never creates an order: it only lands in Nitu's
  inbox with status "new".
*/
import { after } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { isValidPhone } from "@/lib/phone";
import { notifyNewEnquiry } from "@/lib/notifications";
import { UUID_PATTERN, type ActionResult } from "@/lib/admin/action-result";

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Friendly messages for the database's reasons for refusing.
const DATABASE_REASONS: Record<string, string> = {
  product_unavailable: "Sorry, this piece is no longer available for enquiries.",
  too_many_from_phone: "You've sent several enquiries recently. Please wait an hour, or contact Nitu directly.",
  too_many_overall: "We're receiving a lot of enquiries right now. Please try again in a few minutes.",
};

export async function submitEnquiry(productId: string, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const values = {
    customer_name: String(formData.get("customer_name") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
  };

  // 1. Honeypot: bots fill in every field, including this invisible one.
  //    Pretend it worked so the bot doesn't learn to avoid the trap.
  if (String(formData.get("website") ?? "") !== "") {
    return { ok: true, message: "Thank you! Your enquiry has been sent." };
  }

  // 2. Validate.
  const fieldErrors: Record<string, string> = {};
  if (!UUID_PATTERN.test(productId)) return { ok: false, message: "Unknown product.", values };
  if (!values.customer_name) fieldErrors.customer_name = "Please tell us your name.";
  else if (values.customer_name.length > 100) fieldErrors.customer_name = "Please keep your name under 100 characters.";
  if (!values.phone) fieldErrors.phone = "Please enter a phone number so Nitu can reach you.";
  else if (!isValidPhone(values.phone)) fieldErrors.phone = "Please enter a valid phone number, e.g. 01712-345678.";
  if (values.email && (!EMAIL_PATTERN.test(values.email) || values.email.length > 254)) {
    fieldErrors.email = "Please check your email address, or leave it empty.";
  }
  if (values.message.length > 2000) fieldErrors.message = "Please keep your message under 2000 characters.";

  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors, values };
  }

  // 3. Save via the database's one public "door".
  const supabase = createPublicClient();
  const { data: enquiryId, error } = await supabase.rpc("submit_enquiry", {
    p_product_id: productId,
    p_customer_name: values.customer_name,
    p_phone: values.phone,
    p_email: values.email || null,
    p_message: values.message || null,
  });

  if (error) {
    const reason = Object.keys(DATABASE_REASONS).find((key) => error.message.includes(key));
    if (!reason) console.error("[enquiry] Could not save enquiry:", error.code, error.message);
    return {
      ok: false,
      message: reason ? DATABASE_REASONS[reason] : "Sorry, something went wrong. Please try again, or contact Nitu directly.",
      values,
    };
  }

  // 4. Notify after the response has been sent to the customer.
  //    The product name is read from the database, not from the form,
  //    because anything sent by the browser could be faked.
  after(async () => {
    const { data: product } = await supabase.from("products").select("name").eq("id", productId).maybeSingle();
    await notifyNewEnquiry({
      enquiryId: String(enquiryId),
      productName: product?.name ?? "a product",
      customerName: values.customer_name,
      phone: values.phone,
      dashboardPath: `/admin/enquiries/${enquiryId}`,
    });
  });

  return { ok: true, message: "Thank you! Your enquiry has been sent." };
}
