"use server";

import {
  quoteHtml,
  quoteSubject,
  quoteText,
  type Lead,
} from "./quote-email";

/** Outcomes as codes, not sentences. The action can't tell which language
 *  the page is in, so the English it used to return showed on /th too; the
 *  form turns each code into the visitor's language from the dictionary. */
/** What the visitor typed. Never includes the honeypot. */
export type QuoteFormValues = {
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  robot: string;
  facility: string;
  message: string;
};

export type QuoteFormState = {
  status: "idle" | "error" | "success";
  /** required fields that failed validation */
  invalid?: ("name" | "email" | "phone")[];
  /** why the request as a whole failed */
  failure?: "delivery" | "unexpected";
  /** Sent back with every failure. React resets a form after each action,
   *  so without this one bad phone number wiped everything the visitor had
   *  typed; the form remounts with these as its default values. */
  values?: QuoteFormValues;
  /** Counts failed submits. The form is keyed on it so each failure remounts
   *  it with `values`: a <select> ignores a new defaultValue after mount. */
  attempt?: number;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Local-dev sink, loaded lazily so production never imports node:fs at all.
 *  Serverless filesystems are read-only; email is the real destination. */
async function writeDevSink(lead: Lead) {
  const [{ mkdir, appendFile }, path] = await Promise.all([
    import("node:fs/promises"),
    import("node:path"),
  ]);
  const file = path.join(process.cwd(), "data", "leads.jsonl");
  await mkdir(path.dirname(file), { recursive: true });
  await appendFile(file, `${JSON.stringify(lead)}\n`, "utf8");
}

/** Resend REST API directly — one POST, so the SDK would be a dependency
 *  to maintain for no gain. Throws on non-2xx so the caller can log the lead. */
async function sendQuoteEmail(lead: Lead) {
  const apiKey = process.env.RESEND_API_KEY!;
  const from =
    process.env.QUOTE_FROM_EMAIL ?? "AI Robotics <quotes@airoboticsth.com>";
  const to = process.env.QUOTE_TO_EMAIL;
  if (!to) throw new Error("QUOTE_TO_EMAIL is not set");

  const cc = (process.env.QUOTE_CC_EMAILS ?? "")
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);

  const text = quoteText(lead);
  const html = quoteHtml(lead);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      ...(cc.length ? { cc } : {}),
      // so sales can reply straight to the customer
      reply_to: lead.email,
      subject: quoteSubject(lead),
      text,
      html,
    }),
  });

  if (!res.ok) {
    throw new Error(`Resend ${res.status}: ${await res.text()}`);
  }
}

export async function submitQuote(
  prev: QuoteFormState,
  formData: FormData
): Promise<QuoteFormState> {
  // Declared out here so the last-resort catch can still hand them back.
  let values: QuoteFormValues | undefined;
  let attempt = 1;

  // Nothing below may throw: an uncaught error in a Server Action surfaces as
  // a blank "This page couldn't load" screen instead of a form message.
  try {
    attempt = (typeof prev?.attempt === "number" ? prev.attempt : 0) + 1;

    // Honeypot: real users never see or fill this field.
    if (formData.get("website")) {
      return { status: "success" };
    }

    const field = (key: keyof QuoteFormValues) =>
      String(formData.get(key) ?? "").trim();
    values = {
      name: field("name"),
      company: field("company"),
      email: field("email"),
      phone: field("phone"),
      address: field("address"),
      robot: field("robot"),
      facility: field("facility"),
      message: field("message"),
    };
    const { name, email, phone, company, address, robot, facility, message } =
      values;

    const invalid: NonNullable<QuoteFormState["invalid"]> = [];
    if (name.length < 2) invalid.push("name");
    if (!EMAIL_RE.test(email)) invalid.push("email");
    if (phone.replace(/\D/g, "").length < 6) invalid.push("phone");

    if (invalid.length > 0) {
      return { status: "error", invalid, values, attempt };
    }

    const lead: Lead = {
      receivedAt: new Date().toISOString(),
      name,
      email,
      phone,
      company: company || null,
      address: address || null,
      robot: robot || null,
      facility: facility || null,
      message: message || null,
    };

    try {
      if (process.env.RESEND_API_KEY) {
        await sendQuoteEmail(lead);
      } else {
        // No key configured — local development.
        await writeDevSink(lead);
      }
    } catch (err) {
      // Log the whole lead, not just the error: this is the only remaining
      // copy, and it can be recovered by hand from the platform logs.
      console.error("[quote] DELIVERY FAILED — lead follows", err);
      console.error("[quote] LEAD", JSON.stringify(lead));
      return { status: "error", failure: "delivery", values, attempt };
    }

    console.log("[quote] new lead", lead.email, lead.robot ?? "(no model)");
    return { status: "success" };
  } catch (err) {
    console.error("[quote] UNEXPECTED ACTION FAILURE", err);
    return { status: "error", failure: "unexpected", values, attempt };
  }
}
