"use client";

import { useEffect, useRef } from "react";
import { stats } from "@/content/data";
import { prefersReducedMotion } from "@/lib/motion";
import { useLang } from "./LangProvider";
import s from "./Stats.module.css";

/** Contagem de 0 ao valor quando entra na tela. O HTML estático já traz o valor final. */
function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const duration = 1200;
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          el.textContent = String(Math.round(value * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        el.textContent = "0";
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);
  return <span ref={ref}>{value}</span>;
}

export function Stats() {
  const { lang, t } = useLang();
  return (
    <section className={s.stats} aria-label={t.stats.label}>
      <div className="container">
        <dl className={s.grid}>
          {stats.map((stat, i) => (
            <div key={stat.suffix + stat.value} className={s.item} data-reveal style={{ "--i": i } as React.CSSProperties}>
              <dt className={s.label}>{stat.label[lang]}</dt>
              <dd className={s.value}>
                <span className="sr-only">{`${stat.prefix ?? ""}${stat.value}${stat.suffix}`}</span>
                <span aria-hidden="true">
                  {stat.prefix && <span className={s.affix}>{stat.prefix}</span>}
                  <Counter value={stat.value} />
                  <span className={s.affix}>{stat.suffix}</span>
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <p className={s.note}>{t.stats.note}</p>
      </div>
    </section>
  );
}
