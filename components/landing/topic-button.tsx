"use client";

import type { ReactNode } from "react";
import { chooseTopic, scrollToEnquiry, tagLead, track } from "../../lib/landing-actions";

/**
 * A call to action that puts a topic into the enquiry message and brings the form into
 * view. `tag` labels the lead (for example "checklist") so its enquiries can be compared.
 */
export function TopicButton({
  topic,
  course,
  from,
  tag,
  scroll = true,
  className,
  children,
}: {
  topic: string;
  /** One of the form's course options, selected in the Course field as well. */
  course?: string;
  from: string;
  tag?: string;
  scroll?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        track(scroll ? "lp_cta_click" : "lp_topic_pick", { from, topic, ...(course ? { course } : {}) });
        if (tag) tagLead(tag);
        chooseTopic(topic, course);
        if (scroll) scrollToEnquiry();
      }}
    >
      {children}
    </button>
  );
}
