export const nextSteps = [
  {
    title: "Share your details",
    text: "Your contact details, and the country or course you have in mind if you know it.",
  },
  {
    title: "A counsellor gets in touch",
    text: "Using the contact details you provide, to understand where you are starting from.",
  },
  {
    title: "Plan your next steps",
    text: "Countries, courses, costs, and timing, talked through in the order the decisions come.",
  },
];

const received = {
  title: "Enquiry received",
  text: "Your details are now with Eduvert’s counselling team.",
};

/** `firstDone` swaps the first step for a completed one, for the thank-you page. */
export function NextSteps({ className = "", firstDone = false }: { className?: string; firstDone?: boolean }) {
  const steps = firstDone ? [received, ...nextSteps.slice(1)] : nextSteps;
  return (
    <ol className={`lp-steps ${className}`}>
      {steps.map((step, index) => {
        const done = firstDone && index === 0;
        return (
          <li key={step.title} className={done ? "lp-steps-done" : undefined}>
            <span className="lp-steps-num">
              {done ? (
                <>
                  <span aria-hidden="true">✓</span>
                  <span className="sr-only">Done:</span>
                </>
              ) : (
                String(index + 1).padStart(2, "0")
              )}
            </span>
            <span className="lp-steps-title">{step.title}</span>
            <span className="lp-steps-text">{step.text}</span>
          </li>
        );
      })}
    </ol>
  );
}
