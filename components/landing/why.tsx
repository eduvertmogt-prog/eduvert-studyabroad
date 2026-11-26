import { approach, campusPhoto, deskPhoto } from "../../lib/landing";
import { Picture, SectionLabel, rise } from "./bits";

export function WhyEduvert({ index }: { index: string }) {
  return (
    <section className="lp-sec lp-why" aria-labelledby="lp-why-title" data-reveal>
      <div className="lp-wrap lp-why-grid">
        <div className="lp-why-visual">
          <figure className="lp-why-main lp-mask">
            <Picture photo={campusPhoto} sizes="(min-width: 960px) 40vw, 100vw" />
          </figure>
          <figure className="lp-why-inset lp-mask" style={rise(3)}>
            <Picture photo={deskPhoto} sizes="(min-width: 960px) 20vw, 50vw" />
          </figure>
          <p className="lp-why-caption lp-rise" style={rise(4)}>
            Profile, shortlist, applications, funding, visa. One conversation, in the order the decisions come.
          </p>
        </div>

        <div className="lp-why-copy">
          <SectionLabel index={index}>Why Eduvert</SectionLabel>
          <h2 className="lp-h2 lp-rise" id="lp-why-title" style={rise(1)}>
            Guidance built <br className="lp-br" />
            around you, <br className="lp-br" />
            <span className="lp-accent">not a brochure.</span>
          </h2>
          <p className="lp-intro lp-rise" style={rise(2)}>
            Every student arrives with a different mix of grades, budget, timing, and ambition. Eduvert’s counselling
            starts from yours, then works forward to the country, the course, and the paperwork.
          </p>
          <ol className="lp-why-list">
            {approach.map((item, itemIndex) => (
              <li key={item.title} className="lp-rise" style={rise(itemIndex + 3)}>
                <span className="lp-why-num">{String(itemIndex + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
