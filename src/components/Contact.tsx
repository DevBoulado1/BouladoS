"use client";

import { useState } from "react";
import { links } from "@/content/links";
import { copyText, toast } from "@/lib/clipboard";
import { ArrowUpRight, CheckIcon, CopyIcon, DiscordIcon, MailIcon, XIcon, YouTubeIcon } from "./Icons";
import { useLang } from "./LangProvider";
import s from "./Contact.module.css";

function CopyButton({ value, message }: { value: string; message: string }) {
  const { t } = useLang();
  const [done, setDone] = useState(false);
  const onClick = async () => {
    const ok = await copyText(value);
    toast(ok ? message : t.discord.copyFailed);
    if (!ok) return;
    setDone(true);
    window.setTimeout(() => setDone(false), 2200);
  };
  return (
    <button type="button" className={s.copy} onClick={onClick} data-done={done}>
      {done ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
      <span>{done ? t.contact.copied : t.contact.copy}</span>
      <span className="sr-only">: {value}</span>
    </button>
  );
}

export function Contact() {
  const { t } = useLang();
  const c = t.contact;
  return (
    <section id="contact" className={`section ${s.section}`} aria-labelledby="contact-title">
      <div className={s.glow} aria-hidden="true" />
      <div className="container">
        <p className="label" data-reveal>
          <span className={s.index}>{c.index} /</span> {c.kicker}
        </p>
        <h2 id="contact-title" className={s.title} data-reveal style={{ "--i": 1 } as React.CSSProperties}>
          {c.title} <em className="accent-serif">{c.titleAccent}</em>
        </h2>
        <p className={`lead ${s.intro}`} data-reveal style={{ "--i": 2 } as React.CSSProperties}>
          {c.intro}
        </p>

        <div className={s.grid}>
          <div className={`${s.card} ${s.primary}`} data-reveal>
            <span className={s.cardIcon}>
              <DiscordIcon size={26} />
            </span>
            <p className="label">{c.discordLabel}</p>
            <p className={s.handle}>{links.discordUser}</p>
            <CopyButton value={links.discordUser} message={t.discord.copied} />
          </div>

          <a href={links.discordServer} target="_blank" rel="noopener noreferrer" className={`${s.card} ${s.linkCard}`} data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <span className={s.cardIcon}>
              <DiscordIcon size={22} />
            </span>
            <p className="label">{c.server}</p>
            <p className={s.cardTitle}>
              {c.serverCta} <ArrowUpRight size={20} />
            </p>
          </a>

          <div className={s.card} data-reveal style={{ "--i": 2 } as React.CSSProperties}>
            <span className={s.cardIcon}>
              <MailIcon size={22} />
            </span>
            <p className="label">{c.email}</p>
            <a href={`mailto:${links.email}`} className={`${s.cardTitle} ${s.email}`}>
              {links.email}
            </a>
            <CopyButton value={links.email} message={t.discord.emailCopied} />
          </div>
        </div>

        <div className={s.social} data-reveal>
          <p className="label">{c.social}</p>
          <ul>
            <li>
              <a href={links.x} target="_blank" rel="noopener noreferrer" className={s.socialLink}>
                <XIcon size={16} /> X <span className="sr-only">(Twitter)</span>
              </a>
            </li>
            <li>
              <a href={links.youtube} target="_blank" rel="noopener noreferrer" className={s.socialLink}>
                <YouTubeIcon size={18} /> YouTube
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
