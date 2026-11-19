"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitQuote, type QuoteFormState } from "./actions";
import { track } from "@/components/analytics";

export type QuoteFormStrings = {
  name: string; namePlaceholder: string;
  company: string; companyPlaceholder: string;
  email: string; emailPlaceholder: string;
  phone: string; phonePlaceholder: string;
  address: string; addressPlaceholder: string;
  robot: string; robotDefault: string;
  facility: string; facilityPlaceholder: string;
  message: string; messagePlaceholder: string;
  submit: string; submitPending: string;
  successHeading: string; successBody: string;
  errorName: string; errorEmail: string; errorPhone: string;
  errorDelivery: string; errorUnexpected: string;
};

type RobotOption = { slug: string; model: string; kind: string };

const initialState: QuoteFormState = { status: "idle" };

/* A field that failed validation keeps its red border while focused: focus
   is moved to it after a failed submit, and amber there would hide which
   field is wrong at exactly the moment the visitor looks at it.
   16px below `sm`: iOS zooms the page into any field set smaller.
   Placeholders in full fog (6.3:1 on surface); fog/60 was 3.2:1. */
const inputCls =
  "w-full rounded-sm border border-line bg-surface px-4 py-3 text-base text-snow placeholder:text-fog focus:border-amber aria-[invalid=true]:border-danger aria-[invalid=true]:focus:border-danger sm:text-sm";

function Field({
  label,
  name,
  error,
  required,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    // scroll margins keep the label clear of the sticky header when a failed
    // submit scrolls this field into view
    <div data-field className="scroll-mt-24 scroll-mb-8">
      <label htmlFor={name} className="stencil mb-2 block text-fog">
        {label}
        {required && (
          <span className="ml-1 text-amber" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-2 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function QuoteForm({
  preselect,
  robots,
  strings,
}: {
  preselect?: string;
  robots: RobotOption[];
  strings: QuoteFormStrings;
}) {
  const [state, action, pending] = useActionState(submitQuote, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  /* After a failed submit, take the visitor to what needs fixing: the first
   * wrong field, or the message saying the request couldn't be sent. On a
   * phone the errors otherwise land above the screen while the button just
   * tapped stays in view, so nothing seems to happen. Focus is moved without
   * its own scroll so this one can honour the field's scroll margins.
   * The jump is instant, as native validation's is: Chrome's smooth scroll
   * took ~450ms with a slow start, all of it spent before the visitor could
   * see the problem. */
  useEffect(() => {
    if (state.status !== "error") return;
    const form = formRef.current;
    if (!form) return;
    const target = state.invalid?.length
      ? form.elements.namedItem(state.invalid[0])
      : form.querySelector("[data-form-failure]");
    if (!(target instanceof HTMLElement)) return;
    target.focus({ preventScroll: true });
    (target.closest<HTMLElement>("[data-field]") ?? target).scrollIntoView({
      block: "nearest",
      behavior: "instant",
    });
  }, [state]);

  /* The conversion that matters most. generate_lead is GA4's own recommended
   * name, so it can be marked as a key event and imported into Google Ads as
   * a conversion without renaming. Above the early return: a hook must run
   * on every render, including the one that shows the success panel. */
  useEffect(() => {
    if (state.status === "success") track("generate_lead");
  }, [state.status]);

  if (state.status === "success") {
    return (
      <div className="border border-amber/50 bg-surface p-10 text-center">
        <p className="font-mono text-4xl text-amber" aria-hidden="true">
          ✓
        </p>
        <h2 className="display mt-4 text-2xl text-snow">{strings.successHeading}</h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-fog">
          {strings.successBody}
        </p>
      </div>
    );
  }

  const invalid = new Set(state.invalid);
  const errors = {
    name: invalid.has("name") ? strings.errorName : undefined,
    email: invalid.has("email") ? strings.errorEmail : undefined,
    phone: invalid.has("phone") ? strings.errorPhone : undefined,
  };
  const failure =
    state.failure === "delivery"
      ? strings.errorDelivery
      : state.failure === "unexpected"
        ? strings.errorUnexpected
        : undefined;
  // what the visitor typed before a failed submit; empty on first render
  const v = state.values;

  return (
    <form
      // a new key per failed attempt remounts the fields with `v`
      key={state.attempt ?? 0}
      ref={formRef}
      action={action}
      noValidate
      onSubmit={(e) => {
        // The button stays focusable while sending (aria-disabled, because
        // `disabled` would drop focus to the page), so guard a second send.
        if (pending) e.preventDefault();
      }}
      className="space-y-6"
    >
      {/* Honeypot — hidden from people, tempting to bots */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>{/* honeypot: never shown, never translated */}
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={strings.name} name="name" required error={errors.name}>
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            defaultValue={v?.name}
            placeholder={strings.namePlaceholder}
            className={inputCls}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
        </Field>
        <Field label={strings.company} name="company">
          <input
            id="company"
            name="company"
            type="text"
            autoComplete="organization"
            defaultValue={v?.company}
            placeholder={strings.companyPlaceholder}
            className={inputCls}
          />
        </Field>
        <Field label={strings.email} name="email" required error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={v?.email}
            placeholder={strings.emailPlaceholder}
            className={inputCls}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
        </Field>
        <Field label={strings.phone} name="phone" required error={errors.phone}>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            defaultValue={v?.phone}
            placeholder={strings.phonePlaceholder}
            className={inputCls}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined}
          />
        </Field>
      </div>

      <Field label={strings.address} name="address">
        <input
          id="address"
          name="address"
          type="text"
          autoComplete="street-address"
          defaultValue={v?.address}
          placeholder={strings.addressPlaceholder}
          className={inputCls}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={strings.robot} name="robot">
          <select
            id="robot"
            name="robot"
            defaultValue={v?.robot ?? preselect ?? ""}
            className={inputCls}
          >
            <option value="">{strings.robotDefault}</option>
            {robots.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.model} — {r.kind}
              </option>
            ))}
          </select>
        </Field>
        <Field label={strings.facility} name="facility">
          <input
            id="facility"
            name="facility"
            type="text"
            defaultValue={v?.facility}
            placeholder={strings.facilityPlaceholder}
            className={inputCls}
          />
        </Field>
      </div>

      <Field label={strings.message} name="message">
        <textarea
          id="message"
          name="message"
          rows={4}
          defaultValue={v?.message}
          placeholder={strings.messagePlaceholder}
          className={inputCls}
        />
      </Field>

      {/* On the page ground, not the surface panel: danger red reaches
          4.70:1 against base but only 4.21:1 against surface. Focusable so a
          failed send can move focus here. */}
      {failure && (
        <p
          data-form-failure
          tabIndex={-1}
          role="alert"
          className="scroll-mt-24 scroll-mb-8 border border-danger/50 p-4 text-sm text-danger"
        >
          {failure}
        </p>
      )}

      <button
        type="submit"
        aria-disabled={pending || undefined}
        className="stencil w-full rounded-sm bg-amber px-7 py-4 text-ink transition-colors hover:bg-amber-hot aria-[disabled=true]:cursor-wait aria-[disabled=true]:opacity-60 sm:w-auto"
      >
        {pending ? strings.submitPending : strings.submit}
      </button>
    </form>
  );
}
