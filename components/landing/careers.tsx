import { careerPaths } from "../../lib/landing-plan";
import { Arrow, Icon, rise } from "./bits";
import { TopicButton } from "./topic-button";

/**
 * For students who know the career before the country: popular paths, example courses and
 * the countries students often look at. Each card puts that field into the enquiry.
 */
export function CareerPaths() {
  return (
    <section className="lp-sec lp-careers" aria-labelledby="lp-careers-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-plain-head">
          <h2 className="lp-h2 lp-rise" id="lp-careers-title" style={rise(1)}>
            Start with the career, <br className="lp-br" />
            <span className="lp-accent">then pick the course.</span>
          </h2>
          <p className="lp-intro lp-rise" style={rise(2)}>
            Popular study paths for Indian students, and the countries students often look at for each. Your counsellor checks
            which fit your marks and budget.
          </p>
        </div>

        <ul className="lp-cards lp-cards-3">
          {careerPaths.map((path, index) => (
            <li key={path.title} className="lp-rise" style={rise(index + 3)}>
              <TopicButton className="lp-card lp-card-btn" from="careers" scroll={false} topic={`courses in ${path.title.toLowerCase()}`} course={path.course}>
                <span className="lp-card-top">
                  <span className="lp-card-icon">
                    <Icon name={path.icon} />
                  </span>
                  <span className="lp-card-title">{path.title}</span>
                </span>
                <span className="lp-card-text">{path.courses}</span>
                <span className="lp-tags">
                  <span className="sr-only">Often studied in </span>
                  {path.countries.map((country, countryIndex) => (
                    <span key={country}>
                      {country}
                      {countryIndex < path.countries.length - 1 ? <span className="sr-only">, </span> : null}
                    </span>
                  ))}
                </span>
                <span className="lp-card-go" aria-hidden="true">
                  <Icon name="plus" />
                </span>
              </TopicButton>
            </li>
          ))}
        </ul>

        <div className="lp-sec-actions lp-rise" style={rise(9)}>
          <TopicButton className="lp-btn" from="careers" topic="courses that fit my profile">
            Find courses for my profile <Arrow />
          </TopicButton>
        </div>
      </div>
    </section>
  );
}
