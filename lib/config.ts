/** Version of the data policy at /privacidad. Bump it when the policy changes. */
export const POLICY_VERSION = "2026-11";

/** Data controller named in the policy. */
export const DATA_CONTROLLER = {
  name: "Puente Network",
  email: "hola@puentenetwork.com",
  city: "Medellín, Colombia",
};

/** Public contact address (Cloudflare Email Routing). Also receives applications via FormSubmit. */
export const CONTACT_EMAIL = "hola@puentenetwork.com";

/** FormSubmit AJAX endpoint for the /apply form. No API key; the first submission asks hola@ to confirm. */
export const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

/** Public site address, for share links and link previews. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.puentenetwork.com";

/**
 * WhatsApp Channel for the weekly "Top 10 empleos startup". TODO: paste the channel link
 * (https://whatsapp.com/channel/…). While empty, the call to action shows "Muy pronto".
 */
export const WHATSAPP_CHANNEL_URL = "";
