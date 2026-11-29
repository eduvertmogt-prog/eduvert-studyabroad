"use client";

import { type FormEvent, useRef, useState } from "react";
import { enquiryProblem } from "../lib/enquiry-reply";
import { enquiryAttribution } from "../lib/enquiry-context";
import { contact, courseOptions, destinations } from "../lib/site";

type Status = "idle" | "sending" | "sent" | "error";

type EnquiryFormProps = {
  className?: string;
  submitLabel?: string;
  /** Controls the destination select. Values are the destination names in lib/site. */
  destination?: string;
  onDestinationChange?: (value: string) => void;
  /** Called once the enquiry has been saved. The form keeps its values and stays locked. */
  onSent?: (id: string | number | null) => void;
  /** Which form this is, for the CRM: "contact-form" (contact page) or "landing-form" (/studyabroad). */
  formId?: "contact-form" | "landing-form";
};

export function EnquiryForm({
  className,
  submitLabel = "Send enquiry",
  destination,
  onDestinationChange,
  onSent,
  formId = "contact-form",
}: EnquiryFormProps = {}) {
  const [status, setStatus] = useState<Status>("idle");
  const [problem, setProblem] = useState("");
  const busy = useRef(false);
  /** One ID per enquiry: kept across a retry after an error, so the enquiry is saved once; cleared once it is sent. */
  const submissionRef = useRef<string | null>(null);
  const leaving = status === "sent" && Boolean(onSent);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          mobile: data.get("mobile"),
          destination: data.get("destination"),
          course: data.get("course"),
          message: data.get("message"),
          submissionId: (submissionRef.current ??= crypto.randomUUID()),
          formId: formId,
          attribution: enquiryAttribution(),
        }),
      });
      if (!response.ok) {
        // A detail the visitor can fix is named; everything they typed stays in the form.
        setProblem((await enquiryProblem(response))?.message ?? "");
        setStatus("error");
        busy.current = false;
        return;
      }
      if (onSent) {
        const saved = (await response.json().catch(() => null)) as { id?: string | number | null } | null;
        submissionRef.current = null;
        setStatus("sent");
        onSent(saved?.id ?? null);
        return;
      }
      submissionRef.current = null;
      form.reset();
      setStatus("sent");
      busy.current = false;
    } catch {
      setStatus("error");
      busy.current = false;
    }
  }

  const destinationProps =
    destination === undefined
      ? { defaultValue: "" }
      : { value: destination, onChange: (event: React.ChangeEvent<HTMLSelectElement>) => onDestinationChange?.(event.target.value) };

  return (
    <form className={className ? `form-card ${className}` : "form-card"} onSubmit={onSubmit} aria-busy={status === "sending"}>
      <div className="form-grid">
        <label className="field">
          <span>Full name</span>
          <input name="name" type="text" autoComplete="name" required />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="field">
          <span>Mobile</span>
          <input name="mobile" type="tel" autoComplete="tel" inputMode="tel" required />
        </label>
        <label className="field">
          <span>Destination</span>
          <select name="destination" {...destinationProps}>
            <option value="">Not sure yet</option>
            {destinations.map((destination) => (
              <option key={destination.name} value={destination.name}>
                {destination.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Course</span>
          <select name="course" defaultValue="">
            <option value="">Not sure yet</option>
            {courseOptions.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Message</span>
          <textarea name="message" placeholder="Course level, intake, or the question you want answered." />
        </label>
        <button className="btn btn-primary" type="submit" disabled={status === "sending" || leaving}>
          {status === "sending" ? "Sending" : leaving ? "Sent" : submitLabel}{" "}
          <span className="arrow" aria-hidden="true">→</span>
        </button>
      </div>
      <p className="form-note">
        This is saved for the counselling team. You can also call{" "}
        <a href={contact.phoneHref}>{contact.phoneDisplay}</a> or message on{" "}
        <a href={contact.whatsappHref}>WhatsApp</a>.
      </p>
      {status === "sent" ? (
        <p className="form-note" role="status">
          Enquiry received. A counsellor can reply by email, phone, or WhatsApp.
        </p>
      ) : null}
      {status === "error" ? (
        <p className="form-note" role="alert">
          {problem || <>The enquiry was not saved. Call {contact.phoneDisplay} or write to {contact.email}.</>}
        </p>
      ) : null}
    </form>
  );
}
