"use client";

import { ArrowRight } from "./Icons";
import { useLang } from "./LangProvider";
import s from "./Outside.module.css";

/** Faixa secundária: assets 3D para empresas fora do Roblox (specs/site.md §7.9). */
export function Outside() {
  const { t } = useLang();
  return (
    <aside className={s.strip} aria-label="3D assets">
      <div className={`container ${s.inner}`} data-reveal>
        <p className={s.text}>{t.outside.text}</p>
        <a href="#contact" className="text-link">
          {t.outside.cta}
          <ArrowRight size={16} />
        </a>
      </div>
    </aside>
  );
}
