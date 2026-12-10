"use client";

import { tools } from "@/content/data";
import { links } from "@/content/links";
import { ArrowUpRight, DiscordIcon } from "./Icons";
import { useLang } from "./LangProvider";
import { mediaEntry, Picture } from "./Picture";
import { SectionHead } from "./SectionHead";
import s from "./About.module.css";

function NotoriousLockup() {
  const mono = mediaEntry("nts/monogram");
  const notorious = mediaEntry("nts/notorious");
  const workshop = mediaEntry("nts/workshop");
  // Marca do sócio: arquivos oficiais brancos chapados, sem recolorir (design.md §13).
  /* eslint-disable @next/next/no-img-element */
  return (
    <div className={s.lockup} role="img" aria-label="Notorious Workshop">
      <img src={`${mono.src}-320.webp`} width={mono.width} height={mono.height} alt="" className={s.lockMono} loading="lazy" />
      <span className={s.lockWords}>
        <img src={`${notorious.src}-600.webp`} width={notorious.width} height={notorious.height} alt="" loading="lazy" />
        <img src={`${workshop.src}-600.webp`} width={workshop.width} height={workshop.height} alt="" loading="lazy" />
      </span>
    </div>
  );
  /* eslint-enable @next/next/no-img-element */
}

export function About() {
  const { lang, t } = useLang();
  const n = t.about.notorious;
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container">
        <SectionHead id="about-title" index={t.about.index} kicker={t.about.kicker} title={t.about.title} accent={t.about.titleAccent} />

        <div className={s.banner} data-reveal>
          <Picture id="about/banner" alt={t.about.bannerAlt} sizes="(min-width: 1360px) 1280px, 100vw" imgClassName={s.bannerImg} />
        </div>

        <div className={s.grid}>
          <div className={s.bio}>
            {t.about.bio.map((p, i) => (
              <p key={i} data-reveal style={{ "--i": i } as React.CSSProperties} className={i === 0 ? s.bioLead : undefined}>
                {p}
              </p>
            ))}
          </div>
          <aside className={s.side} data-reveal style={{ "--i": 2 } as React.CSSProperties}>
            <p className="label">{t.about.tools}</p>
            <ul className={s.tools}>
              {tools.map((tool) => (
                <li key={tool} className="chip chip-dot">
                  {tool}
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <div className={s.nts} data-reveal>
          <div className={s.ntsHead}>
            <NotoriousLockup />
            <p className={s.ntsText}>{n.text}</p>
            <a href={links.notoriousDiscord} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              <DiscordIcon size={18} />
              {n.cta}
            </a>
          </div>

          <p className={`label ${s.foundersLabel}`}>{n.founders}</p>
          <ul className={s.founders}>
            <li className={s.founder}>
              <div className={s.photo}>
                <Picture id="people/boulados" alt={n.bouladosAlt} sizes="(min-width: 600px) 400px, 92vw" imgClassName={`${s.photoImg} ${s.photoBoulados}`} />
              </div>
              <div className={s.founderText}>
                <h3 className={s.founderName}>BouladoS</h3>
                <p className="label">
                  {n.coFounder} · {n.bouladosRole}
                </p>
              </div>
            </li>
            <li className={`${s.founder} ${s.founderLink}`}>
              <div className={s.photo}>
                <Picture id="people/henrique" alt={n.henriqueAlt} sizes="(min-width: 600px) 400px, 92vw" imgClassName={`${s.photoImg} ${s.photoHenrique}`} />
              </div>
              <div className={s.founderText}>
                <h3 className={s.founderName}>
                  <a href={links.henrique} target="_blank" rel="noopener noreferrer" className={s.stretched} data-cursor={lang === "pt" ? "Ver" : "Visit"}>
                    Henrique Rocha
                  </a>
                </h3>
                <p className="label">
                  {n.coFounder} · {n.henriqueRole}
                </p>
                <span className={`text-link ${s.portfolio}`} aria-hidden="true">
                  {n.portfolio} <ArrowUpRight size={16} />
                </span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
