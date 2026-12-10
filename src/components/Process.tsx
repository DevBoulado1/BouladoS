"use client";

import { useLang } from "./LangProvider";
import { SectionHead } from "./SectionHead";
import s from "./Process.module.css";

export function Process() {
  const { t } = useLang();
  return (
    <section className={`section ${s.section}`} aria-labelledby="process-title">
      <div className="container">
        <SectionHead id="process-title" index={t.process.index} kicker={t.process.kicker} title={t.process.title} accent={t.process.titleAccent} />
        <ol className={s.steps}>
          {t.process.steps.map((step, i) => (
            <li key={i} className={s.step} data-reveal style={{ "--i": i } as React.CSSProperties}>
              <span className={s.marker} aria-hidden="true">
                <span>{i + 1}</span>
              </span>
              <h3 className={s.title}>{step.title}</h3>
              <p className={s.text}>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
