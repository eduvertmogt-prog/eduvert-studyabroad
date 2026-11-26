"use client";

import { useId, useState } from "react";
import { Arrow, SectionLabel, rise } from "./bits";
import { CtaLink } from "./cta-link";

type Service = { title: string; lede: string; text: string; points: string[] };

export function EditorialServices({ index, services }: { index: string; services: Service[] }) {
  const [open, setOpen] = useState(0);
  const baseId = useId();

  return (
    <section className="lp-sec lp-services" aria-labelledby="lp-services-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-sec-head">
          <div>
            <SectionLabel index={index}>Services</SectionLabel>
            <h2 className="lp-h2 lp-rise" id="lp-services-title" style={rise(1)}>
              Four parts <br className="lp-br" />
              of one plan.
            </h2>
          </div>
          <div className="lp-sec-aside lp-rise" style={rise(2)}>
            <p className="lp-intro">
              Each service stands on its own, and each one feeds the next. Open a row to see what it covers.
            </p>
            <CtaLink className="lp-textlink">
              Talk to a counsellor <Arrow />
            </CtaLink>
          </div>
        </div>

        <ul className="lp-rows">
          {services.map((service, serviceIndex) => {
            const isOpen = open === serviceIndex;
            const buttonId = `${baseId}-b${serviceIndex}`;
            const panelId = `${baseId}-p${serviceIndex}`;
            return (
              <li
                key={service.title}
                className={`lp-row lp-rise${isOpen ? " is-open" : ""}`}
                style={rise(serviceIndex + 2)}
              >
                <h3 className="lp-row-h">
                  <button
                    type="button"
                    id={buttonId}
                    className="lp-row-btn"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? -1 : serviceIndex)}
                  >
                    <span className="lp-row-num">{String(serviceIndex + 1).padStart(2, "0")}</span>
                    <span className="lp-row-title">{service.title}</span>
                    <span className="lp-row-lede">{service.lede}</span>
                    <span className="lp-plus" aria-hidden="true" />
                  </button>
                </h3>
                <div className="lp-collapse" id={panelId} role="region" aria-labelledby={buttonId} data-open={isOpen}>
                  <div className="lp-collapse-in" inert={!isOpen}>
                    <div className="lp-row-body">
                      <p>{service.text}</p>
                      <ul className="lp-ticks">
                        {service.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
