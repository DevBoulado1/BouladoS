"use client";

import { ServiceIcon } from "./Icons";
import { useLang } from "./LangProvider";
import { SectionHead } from "./SectionHead";
import s from "./Services.module.css";

export function Services() {
  const { t } = useLang();
  return (
    <section id="services" className="section" aria-labelledby="services-title">
      <div className="container">
        <SectionHead id="services-title" index={t.services.index} kicker={t.services.kicker} title={t.services.title} accent={t.services.titleAccent} />
        <ol className={s.list}>
          {t.services.items.map((item, i) => (
            <li key={i} className={s.row} data-reveal style={{ "--i": i } as React.CSSProperties}>
              <span className={`label ${s.num}`}>0{i + 1}</span>
              <span className={s.icon}>
                <ServiceIcon index={i} size={26} />
              </span>
              <h3 className={s.title}>{item.title}</h3>
              <p className={s.text}>{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
