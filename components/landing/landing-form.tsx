"use client";

import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  countryFromUrl,
  destinationEvent,
  destinationSyncEvent,
  enquirySentKey,
  pickedEvent,
  topicEvent,
  track,
} from "../../lib/landing-actions";
import { type IconName, landingWhatsappHref, officeDirectionsHref } from "../../lib/landing";
import { thankYouPath } from "../../lib/landing-route";
import { contact, courseOptions, destinations } from "../../lib/site";
import { Arrow, Icon } from "./bits";
import { enquiryAttribution } from "../../lib/enquiry-context";
import { checkContact, displayIndianMobile, MOBILE_MESSAGE, normalizeIndianMobile } from "../../lib/enquiry-contact";
import { enquiryContactRules } from "../../lib/enquiry-intake";
import { enquiryProblem } from "../../lib/enquiry-reply";

const destinationNames = destinations.map((destination) => destination.name);
const mobileHint = MOBILE_MESSAGE;
const nameHint = "Enter your name, so the counsellor knows who to ask for.";
const emailHint = "Enter your email in full, for example name@gmail.com.";

type Status = "idle" | "sending" | "error";

/**
 * The shared rule (lib/enquiry-contact.ts, also applied by the server and the CRM): an Indian mobile number, 10 digits
 * starting 6-9, optionally with +91, 91 or 0. Returns "+91XXXXXXXXXX", or null.
 */
export function normaliseMobile(raw: string) {
  return normalizeIndianMobile(raw);
}

const emailOk = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** Common slips in the domains most enquiries use. Only exact matches are corrected. */
const domainFixes: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.om": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outlook.con": "outlook.com",
  "rediffmail.con": "rediffmail.com",
  "redifmail.com": "rediffmail.com",
  "icloud.con": "icloud.com",
};

function suggestEmail(value: string) {
  const [local, domain] = value.trim().toLowerCase().split("@");
  if (!local || !domain) return "";
  const fixed = domainFixes[domain];
  return fixed ? `${value.trim().split("@")[0]}@${fixed}` : "";
}

/**
 * The site's enquiry form: name, email, mobile, destination, course and message, saved
 * through /api/enquiries. Each field confirms itself with a tick when complete, and the
 * destination and message can be filled from elsewhere on the page without the page
 * jumping: when the form is off screen, the dock confirms the pick instead.
 */
export function LandingForm() {
  const router = useRouter();
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const busy = useRef(false);
  /** One ID per enquiry: kept across a retry after an error, so the enquiry is saved once; cleared once it is sent. */
  const submissionRef = useRef<string | null>(null);
  const destinationRef = useRef("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [destination, setDestination] = useState("");
  const [course, setCourse] = useState("");
  const [message, setMessage] = useState("");
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [emailSuggestion, setEmailSuggestion] = useState("");
  const [destinationNote, setDestinationNote] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [leaving, setLeaving] = useState(false);
  const [notice, setNotice] = useState("");

  const nameOk = name.trim().length > 1;
  const mobileOk = normaliseMobile(mobile) !== null;
  const mailOk = emailOk(email);
  const done = [nameOk, mobileOk, mailOk].filter(Boolean).length;
  const ids = {
    name: `${baseId}-name-error`,
    email: `${baseId}-email-error`,
    emailTip: `${baseId}-email-tip`,
    mobile: `${baseId}-mobile-error`,
    destination: `${baseId}-destination-note`,
  };

  destinationRef.current = destination;

  function markStarted(source: string) {
    if (started.current) return;
    started.current = true;
    track("lp_form_start", { source });
  }

  /** True when most of the form is on screen, so a pick can be shown where it lands. */
  function formInView() {
    const box = rootRef.current?.getBoundingClientRect();
    if (!box) return false;
    return box.top < window.innerHeight * 0.75 && box.bottom > window.innerHeight * 0.25;
  }

  function confirmPick(selector: string, text: string) {
    if (formInView()) {
      const field = rootRef.current?.querySelector(selector)?.closest<HTMLElement>(".lp-field");
      if (!field) return;
      field.classList.remove("is-picked");
      void field.offsetWidth;
      field.classList.add("is-picked");
      return;
    }
    window.dispatchEvent(new CustomEvent<string>(pickedEvent, { detail: text }));
  }

  useEffect(() => {
    // An ad link can name the destination, e.g. /studyabroad?country=canada.
    const fromUrl = countryFromUrl(destinationNames);
    if (fromUrl) setDestination(fromUrl);

    function onChoose(event: Event) {
      const chosen = (event as CustomEvent<string>).detail;
      if (chosen !== "" && !destinationNames.includes(chosen)) return;
      const previous = destinationRef.current;
      setDestination(chosen);
      setDestinationNote(
        chosen && previous && previous !== chosen
          ? `Changed from ${previous}. One destination per enquiry; name any others in your message.`
          : "",
      );
      setNotice(chosen ? `${chosen} is selected as your destination.` : "Destination left open. A counsellor can help you choose.");
      markStarted("destination");
      confirmPick('select[name="destination"]', chosen ? `${chosen} added to your enquiry` : "Destination left open for now");
    }
    function onTopic(event: Event) {
      const topic = (event as CustomEvent<string>).detail;
      if (!topic) return;
      const line = `I'd like to talk about: ${topic}`;
      setMessage((current) => (current.includes(line) ? current : current.trim() ? `${current.trim()}\n${line}` : line));
      setNotice(`Your question about ${topic.toLowerCase()} is added to the message.`);
      markStarted("topic");
      confirmPick('textarea[name="message"]', "Your question is in your enquiry");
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

    // Only the mobile number is required (the CRM files a phone-only enquiry as Incomplete). A name or email the
    // visitor typed must still be valid. The server checks the same rules again before saving.
    const check = checkContact({ name, email, phone: mobile }, enquiryContactRules);
    if (!check.ok) {
      setNameError(check.errors.name ? nameHint : "");
      setEmailError(check.errors.email ? emailHint : "");
      setMobileError(check.errors.phone ? mobileHint : "");
      const firstBad = check.errors.name ? "name" : check.errors.email ? "email" : "mobile";
      form.querySelector<HTMLInputElement>(`[name="${firstBad}"]`)?.focus();
      track("lp_form_invalid", { field: firstBad });
      return;
    }

    busy.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: check.name,
          email: check.email,
          mobile: check.phone,
          destination,
          course,
          message: message.trim(),
          submissionId: (submissionRef.current ??= crypto.randomUUID()),
          formId: "landing-form",
          attribution: enquiryAttribution(),
        }),
      });
      if (!response.ok) {
        // A detail the visitor can fix is named on its field; everything they typed stays in the form.
        const problem = await enquiryProblem(response);
        if (problem?.field === "mobile") setMobileError(problem.message);
        else if (problem?.field === "email") setEmailError(problem.message);
        else if (problem?.field === "name") setNameError(problem.message);
        throw new Error(String(response.status));
      }
      const result = (await response.json().catch(() => null)) as { id?: string | number | null } | null;
      submissionRef.current = null;
      // A phone-only enquiry: the thank-you page says which number the team will call.
      const callNumber = check.incomplete ? displayIndianMobile(check.phone) : undefined;
      track("generate_lead", { form: "studyabroad", destination: destination || "Not sure yet" });
      try {
        sessionStorage.setItem(enquirySentKey, JSON.stringify({ id: result?.id ?? null, at: Date.now(), callNumber }));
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
        <h2 className="lp-form-title" id="enquire-title" tabIndex={-1} data-enquiry-title>
          Book your free counselling session
        </h2>
        <p className="lp-form-intro">Share a few details and an Eduvert counsellor will get in touch to talk through your plans.</p>
      </div>

      <form className="lp-form-body" onSubmit={onSubmit} aria-busy={status === "sending"} aria-labelledby="enquire-title" noValidate>
        <div className="lp-fields">
          <Field icon="user" label="Your name" ok={nameOk} full error={nameError} errorId={ids.name}>
            <input
              name="name"
              type="text"
              autoComplete="name"
              placeholder="First and last name"
              value={name}
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? ids.name : undefined}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError && e.target.value.trim().length > 1) setNameError("");
              }}
              onBlur={() => {
                if (name.trim() && !nameOk) setNameError(nameHint);
              }}
            />
          </Field>
          <Field
            icon="mail"
            label="Email"
            ok={mailOk && !emailSuggestion}
            error={emailError}
            errorId={ids.email}
            note={
              emailSuggestion ? (
                <span id={ids.emailTip}>
                  Did you mean{" "}
                  <button
                    type="button"
                    className="lp-field-fix"
                    onClick={() => {
                      setEmail(emailSuggestion);
                      setEmailSuggestion("");
                      track("lp_email_fix", {});
                    }}
                  >
                    {emailSuggestion}
                  </button>
                  ?
                </span>
              ) : null
            }
          >
            <input
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="name@example.com"
              value={email}
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? ids.email : emailSuggestion ? ids.emailTip : undefined}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError && emailOk(e.target.value)) setEmailError("");
                if (emailSuggestion) setEmailSuggestion("");
              }}
              onBlur={() => {
                if (email.trim() && !mailOk) setEmailError(emailHint);
                setEmailSuggestion(mailOk ? suggestEmail(email) : "");
              }}
            />
          </Field>
          <Field icon="phone" label="Phone number" ok={mobileOk} error={mobileError} errorId={ids.mobile}>
            <input
              name="mobile"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder={contact.phoneDisplay.replace(/^\+91-/, "")}
              required
              value={mobile}
              aria-invalid={mobileError ? true : undefined}
              aria-describedby={mobileError ? ids.mobile : undefined}
              onChange={(e) => {
                setMobile(e.target.value);
                if (mobileError && normaliseMobile(e.target.value)) setMobileError("");
              }}
              onBlur={() => {
                if (mobile.trim() && !mobileOk) setMobileError(mobileHint);
              }}
            />
          </Field>
          <Field
            icon="globe"
            label="Destination"
            ok={destination !== ""}
            note={destinationNote ? <span id={ids.destination}>{destinationNote}</span> : null}
          >
            <select
              name="destination"
              value={destination}
              aria-describedby={destinationNote ? ids.destination : undefined}
              onChange={(e) => {
                setDestination(e.target.value);
                setDestinationNote("");
              }}
            >
              <option value="">Not sure yet</option>
              {destinationNames.map((item) => (
                <option key={item} value={item}>
                  {item}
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
          <Field icon="chat" label="Message" aside="optional" full>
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

        <p className="lp-form-privacy">
          Your details are used only to reply about study abroad. <a href="/privacy-policy">Privacy policy</a>
        </p>

        {status === "error" ? (
          <p className="lp-form-alert" role="alert">
            The enquiry was not saved, and nothing you typed is lost. Try again, call{" "}
            <a href={contact.phoneHref}>{contact.phoneDisplay}</a> or write to <a href={contact.emailHref}>{contact.email}</a>.
          </p>
        ) : null}
      </form>

      <ul className="lp-form-trust">
        <li>
          <Icon name="phone" />
          <span>
            A counsellor calls or WhatsApps you on this number. Rather start now? Call{" "}
            <a href={contact.phoneHref} onClick={() => track("lp_call", { from: "form" })}>
              {contact.phoneDisplay}
            </a>{" "}
            or{" "}
            <a href={landingWhatsappHref} target="_blank" rel="noopener noreferrer" onClick={() => track("lp_whatsapp", { from: "form" })}>
              message on WhatsApp
            </a>
            .
          </span>
        </li>
        <li>
          <Icon name="pin" />
          <span>
            Or meet in person at Haware Centurion Mall, Seawoods.{" "}
            <a href={officeDirectionsHref} target="_blank" rel="noopener noreferrer" onClick={() => track("lp_directions", { from: "form" })}>
              Get directions
            </a>
          </span>
        </li>
      </ul>
      <p className="sr-only" role="status" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

function Field({
  icon,
  label,
  aside,
  ok = false,
  full = false,
  error,
  errorId,
  note,
  children,
}: {
  icon: IconName;
  label: string;
  /** Quiet text after the label, such as "optional" or a format. */
  aside?: string;
  ok?: boolean;
  full?: boolean;
  error?: string;
  errorId?: string;
  /** A helpful line under the control that is not an error. */
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`lp-field${full ? " lp-field-full" : ""}${ok ? " is-ok" : ""}${error ? " is-bad" : ""}`}>
      <label className="lp-field-in">
        <span className="lp-field-label">
          {label}
          {aside ? <em> {aside}</em> : null}
        </span>
        <span className="lp-field-box">
          <Icon name={icon} className="lp-field-icon" />
          {children}
          <span className="lp-field-tick" aria-hidden="true">
            <Icon name="check" />
          </span>
        </span>
      </label>
      {error ? (
        <small className="lp-field-error" id={errorId}>
          {error}
        </small>
      ) : note ? (
        <small className="lp-field-note">{note}</small>
      ) : null}
    </div>
  );
}
