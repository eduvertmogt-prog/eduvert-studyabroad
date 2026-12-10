"use client";

import type { ReactNode } from "react";
import { chooseTopic, pickedEvent, scrollToEnquiry, track } from "../../lib/landing-actions";

/**
 * A call to action that puts a topic into the enquiry, which carries it to the CRM as its note.
 * By default it also opens the lead form. With `scroll` off it only adds the topic, and the
 * bottom bar confirms the pick so the visitor knows it was kept.
 */
export function TopicButton({
  topic,
  from,
  scroll = true,
  className,
  children,
}: {
  topic: string;
  from: string;
  scroll?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={(event) => {
        track(scroll ? "lp_cta_click" : "lp_topic_pick", { from, topic });
        chooseTopic(topic);
        if (scroll) {
          scrollToEnquiry(event);
          return;
        }
        const label = topic.charAt(0).toUpperCase() + topic.slice(1);
        window.dispatchEvent(new CustomEvent<string>(pickedEvent, { detail: `${label} added to your enquiry` }));
      }}
    >
      {children}
    </button>
  );
}
