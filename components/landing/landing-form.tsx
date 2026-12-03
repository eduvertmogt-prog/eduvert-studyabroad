"use client";

import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  destinationEvent,
  destinationSyncEvent,
  enquirySentKey,
  scrollToEnquiry,
  topicEvent,
  track,
} from "../../lib/landing-actions";
import type { IconName } from "../../lib/landing";
import { thankYouPath } from "../../lib/landing-route";
import { contact, courseOptions, destinations } from "../../lib/site";
import { Arrow, Icon } from "./bits";

const destinationNames = new Set(destinations.map((destination) => destination.name));
const mobileHint = "Enter a 10-digit mobile number, or an international number starting with +.";

type Status = "idle" | "sending" | "error";

/**
 * Accepts an Indian 10-digit mobile in the usual written forms, or any international
 * number written with a leading +. Returns the number to save, or null if it cannot be a phone.
 */
export function normaliseMobile(raw: string) {
  const plus = raw.trim().startsWith("+");
  const digits = raw.replace(/\D/g, "");
  if (!plus && /^[6-9]\d{9}$/.test(digits)) return `+91 ${digits}`;
  if (!plus && /^0[6-9]\d{9}$/.test(digits)) return `+91 ${digits.slice(1)}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+91 ${digits.slice(2)}`;
  if (plus && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  return null;
}

const emailOk = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/**
 * The site's enquiry form: name, email, mobile, destination, course and message, saved
 * through /api/enquiries. Each field confirms itself with a tick when complete, and the
 * destination and message can be filled from elsewhere on the page.
 */
export function LandingForm() {
  const router = useRouter();
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const busy = useRef(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [destination, setDestination] = useState("");
  const [course, setCourse] = useState("");
  const [message, setMessage] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [leaving, setLeaving] = useState(false);
  const [notice, setNotice] = useState("");

  const nameOk = name.trim().length > 1;
  const mobileOk = normaliseMobile(mobile) !== null;
  const mailOk = emailOk(email);
  const done = [nameOk, mobileOk, mailOk].filter(Boolean).length;

  function markStarted(source: string) {
    if (started.current) return;
    started.current = true;
    track("lp_form_start", { source });
  }

  function pulse(selector: string) {
    const control = rootRef.current?.querySelector(selector) as HTMLElement | null | undefined;
    control?.focus({ preventScroll: true });
    const field = control?.closest<HTMLElement>(".lp-field");
    if (!field) return;
    field.classList.remove("is-picked");
    void field.offsetWidth;
    field.classList.add("is-picked");
  }

  useEffect(() => {
    function onChoose(event: Event) {
      const chosen = (event as CustomEvent<string>).detail;
      if (chosen !== "" && !destinationNames.has(chosen)) return;
      setDestination(chosen);
      setNotice(chosen ? `${chosen} is selected as your destination.` : "Destination left open. A counsellor can help you choose.");
      markStarted("destination");
      scrollToEnquiry(false);
      pulse('select[name="destination"]');
    }
    function onTopic(event: Event) {
      const topic = (event as CustomEvent<string>).detail;
      if (!topic) return;
      const line = `I'd like to talk about: ${topic}`;
      setMessage((current) => (current.includes(line) ? current : current.trim() ? `${current.trim()}\n${line}` : line));
      setNotice(`Your question about ${topic.toLowerCase()} is added to the message.`);
      markStarted("topic");
      scrollToEnquiry(false);
      pulse('textarea[name="message"]');
    }
    window.addEventListener(destinationEvent, onChoose);
    window.addEventListener(topicEvent, onTopic);
    return () => {
      window.removeEventListener(destinationEvent, onChoose);
      window.removeEventListener(topicEvent, onTopic);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent<string>(destinationSyncEvent, { detail: destination }));
  }, [destination]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;

    const saved = normaliseMobile(mobile);
    if (!nameOk || !mailOk || !saved) {
      if (!saved) setMobileError(mobileHint);
      const firstBad = !nameOk ? "name" : !saved ? "mobile" : "email";
      form.querySelector<HTMLInputElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }

    busy.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          mobile: saved,
          destination,
          course,
          message: message.trim(),
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const result = (await response.json().catch(() => null)) as { id?: string | number | null } | null;
      track("generate_lead", { form: "studyabroad", destination: destination || "Not sure yet" });
      try {
        sessionStorage.setItem(enquirySentKey, JSON.stringify({ id: result?.id ?? null, at: Date.now() }));
      } catch {
        /* storage unavailable: the thank-you page falls back to neutral copy */
      }
      setLeaving(true);
      router.push(thankYouPath);
    } catch {
      setStatus("error");
      busy.current = false;
    }
  }

  const left = 3 - done;
  const hint = done === 3 ? "All set. Ready when you are." : left === 3 ? "Takes about 30 seconds." : `${left} more ${left === 1 ? "detail" : "details"} to go.`;

  return (
    <div className="lp-form" ref={rootRef} onFocusCapture={() => markStarted("field")}>
      <div className="lp-form-head">
        <p className="lp-mini">Free counselling</p>
        <h2 className="lp-form-title" id="enquire-title" tabIndex={-1} data-enquiry-title>
          Book your free counselling session
        </h2>
        <p className="lp-form-intro">Share a few details and an Eduvert counsellor will get in touch to talk through your plans.</p>
      </div>

      <form className="lp-form-body" onSubmit={onSubmit} aria-busy={status === "sending"} aria-labelledby="enquire-title" noValidate>
        <div className="lp-fields">
          <Field icon="user" label="Full name" ok={nameOk} full>
            <input name="name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field icon="mail" label="Email" ok={mailOk}>
            <input name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field icon="phone" label="Mobile" ok={mobileOk} error={mobileError} errorId={`${baseId}-mobile-error`}>
            <input
              name="mobile"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              required
              placeholder="10-digit mobile"
              value={mobile}
              aria-invalid={mobileError ? true : undefined}
              aria-describedby={mobileError ? `${baseId}-mobile-error` : undefined}
              onChange={(e) => {
                setMobile(e.target.value);
                if (mobileError && normaliseMobile(e.target.value)) setMobileError("");
              }}
              onBlur={() => {
                if (mobile.trim() && !mobileOk) setMobileError(mobileHint);
              }}
            />
          </Field>
          <Field icon="globe" label="Destination" ok={destination !== ""}>
            <select name="destination" value={destination} onChange={(e) => setDestination(e.target.value)}>
              <option value="">Not sure yet</option>
              {destinations.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </Field>
          <Field icon="book" label="Course" ok={course !== ""}>
            <select name="course" value={course} onChange={(e) => setCourse(e.target.value)}>
              <option value="">Not sure yet</option>
              {courseOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
          <Field icon="chat" label="Message" full optional>
            <textarea
              name="message"
              rows={2}
              maxLength={2000}
              placeholder="Course level, intake, or the question you want answered."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </Field>
        </div>

        <div className="lp-form-foot">
          <div className="lp-form-meter" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <span key={index} className={index < done ? "is-on" : undefined} />
            ))}
          </div>
          <p className="lp-form-hint">{hint}</p>
        </div>

        <button className="lp-btn lp-form-submit" type="submit" disabled={status === "sending" || leaving}>
          {status === "sending" ? "Sending…" : leaving ? "Sent ✓" : "Get Free Counselling"} <Arrow />
        </button>

        {status === "error" ? (
          <p className="lp-form-alert" role="alert">
            The enquiry was not saved. Call <a href={contact.phoneHref}>{contact.phoneDisplay}</a> or write to{" "}
            <a href={contact.emailHref}>{contact.email}</a>.
          </p>
        ) : null}
      </form>

      <p className="lp-form-trust">
        <Icon name="check" />
        <span>
          This is saved for the counselling team. You can also call{" "}
          <a href={contact.phoneHref} onClick={() => track("lp_call", { from: "form" })}>
            {contact.phoneDisplay}
          </a>{" "}
          or message on{" "}
          <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" onClick={() => track("lp_whatsapp", { from: "form" })}>
            WhatsApp
          </a>
          .
        </span>
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

function Field({
  icon,
  label,
  ok = false,
  full = false,
  optional = false,
  error,
  errorId,
  children,
}: {
  icon: IconName;
  label: string;
  ok?: boolean;
  full?: boolean;
  optional?: boolean;
  error?: string;
  errorId?: string;
  children: ReactNode;
}) {
  return (
    <label className={`lp-field${full ? " lp-field-full" : ""}${ok ? " is-ok" : ""}${error ? " is-bad" : ""}`}>
      <span className="lp-field-label">
        {label}
        {optional ? <em> optional</em> : null}
      </span>
      <span className="lp-field-box">
        <Icon name={icon} className="lp-field-icon" />
        {children}
        <span className="lp-field-tick" aria-hidden="true">
          <Icon name="check" />
        </span>
      </span>
      {error ? (
        <small className="lp-field-error" id={errorId}>
          {error}
        </small>
      ) : null}
    </label>
  );
}
