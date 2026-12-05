import "server-only";

/*
  NEW-ENQUIRY NOTIFICATIONS
  -------------------------
  How Nitu should hear about new enquiries isn't decided yet (email?
  Telegram? WhatsApp?). So this is built as a list of "channels":

    channels = [ logChannel, emailChannel, telegramChannel, ... ]

  To add one later, write an object with a `name` and a `send()` function
  and add it to the list below. The enquiry form, the database and the
  inbox never need to change.

  Important: notifications are sent AFTER the enquiry is safely saved, so
  even if every channel fails, the enquiry is still in the admin inbox.
*/

export type NewEnquiryNotice = {
  enquiryId: string;
  productName: string;
  customerName: string;
  phone: string;
  /** Link to open this enquiry in the dashboard. */
  dashboardPath: string;
};

export type NotificationChannel = {
  name: string;
  send: (notice: NewEnquiryNotice) => Promise<void>;
};

/*
  Default channel: writes a line to the server log (visible in the
  terminal locally, or in Vercel's logs). It deliberately logs only the
  enquiry ID, never the customer's name or phone, because logs are not
  a safe place for personal information.
*/
const logChannel: NotificationChannel = {
  name: "server-log",
  async send(notice) {
    console.info(`[enquiry] New enquiry received: ${notice.enquiryId} (${notice.dashboardPath})`);
  },
};

// ⬇️ Add new channels here when a notification method is chosen.
const channels: NotificationChannel[] = [logChannel];

/** Sends to every channel. One channel failing never stops the others. */
export async function notifyNewEnquiry(notice: NewEnquiryNotice): Promise<void> {
  const results = await Promise.allSettled(channels.map((channel) => channel.send(notice)));
  results.forEach((result, i) => {
    if (result.status === "rejected") {
      console.error(`[enquiry] Notification channel "${channels[i].name}" failed:`, result.reason);
    }
  });
}
