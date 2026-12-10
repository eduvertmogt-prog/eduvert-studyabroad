import { checklistItems } from "../../lib/landing-plan";
import { Icon, rise } from "./bits";
import { TopicButton } from "./topic-button";

/**
 * A free resource as a second reason to get in touch. The button opens the same enquiry
 * form with the checklist named in the message, and labels the lead "checklist".
 */
export function ChecklistBand() {
  return (
    <section className="lp-checklist" aria-labelledby="lp-checklist-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-checklist-card">
          <div className="lp-checklist-copy">
            <h2 className="lp-h2 lp-rise" id="lp-checklist-title" style={rise(1)}>
              Get the documents checklist <span className="lp-accent">on WhatsApp.</span>
            </h2>
            <p className="lp-intro lp-rise" style={rise(2)}>
              Everything to keep ready for applications and the student visa, country by country. Free.
            </p>
            <div className="lp-rise" style={rise(3)}>
              <TopicButton
                className="lp-btn lp-btn-light"
                from="checklist"
                tag="checklist"
                topic="the study abroad documents checklist on WhatsApp"
              >
                <Icon name="download" /> Send me the checklist
              </TopicButton>
              <p className="lp-checklist-small">Opens the same enquiry form. A counsellor sends the checklist on WhatsApp.</p>
            </div>
          </div>

          <div className="lp-checklist-preview lp-rise" style={rise(3)} aria-label="What the checklist covers" role="group">
            <p className="lp-checklist-head">
              <Icon name="file" /> Study abroad documents
            </p>
            <ul>
              {checklistItems.map((item) => (
                <li key={item.text} className={item.faded ? "is-faded" : undefined}>
                  <Icon name="check" />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
