"use client";

import { links } from "@/content/links";
import { ArrowUp, DiscordIcon, XIcon, YouTubeIcon } from "./Icons";
import { useLang } from "./LangProvider";
import { mediaEntry } from "./Picture";
import s from "./Footer.module.css";

const sections = ["work", "games", "services", "about", "contact"] as const;

export function Footer() {
  const { t } = useLang();
  const word = mediaEntry("brand/wordmark");
  return (
    <footer className={s.footer}>
      <div className={`container ${s.top}`}>
        <div className={s.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${word.src}-480.webp`} width={word.width} height={word.height} alt="BouladoS" loading="lazy" />
          <p className="label">{t.footer.tagline}</p>
        </div>
        <nav className={s.nav} aria-label="Footer">
          {sections.map((id) => (
            <a key={id} href={`#${id}`}>
              {t.nav[id]}
            </a>
          ))}
        </nav>
        <div className={s.social}>
          <a href={links.discordServer} target="_blank" rel="noopener noreferrer" aria-label="Discord">
            <DiscordIcon size={18} />
          </a>
          <a href={links.x} target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)">
            <XIcon size={16} />
          </a>
          <a href={links.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube">
            <YouTubeIcon size={18} />
          </a>
        </div>
      </div>
      <div className="container">
        <div className={s.bottom}>
          <p>{t.footer.rights}</p>
          <a href="#top" className={s.toTop}>
            {t.footer.top} <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}
