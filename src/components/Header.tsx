"use client";

import { useEffect, useRef, useState } from "react";
import { lockScroll } from "@/lib/motion";
import { DiscordButton } from "./DiscordButton";
import { CloseIcon, MenuIcon } from "./Icons";
import { useLang } from "./LangProvider";
import { mediaEntry } from "./Picture";
import s from "./Header.module.css";

const sections = ["work", "games", "services", "about", "contact"] as const;

export function Header() {
  const { lang, setLang, t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const word = mediaEntry("brand/wordmark");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // A rolagem até a âncora é feita pelo handler global em Motion.tsx; aqui só fechamos o menu.
  const closeMenu = () => {
    if (!open) return;
    setOpen(false);
    lockScroll(false);
  };

  const langSwitch = (
    <div className={s.lang} role="group" aria-label={t.nav.language}>
      {(["en", "pt"] as const).map((code) => (
        <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)} lang={code === "pt" ? "pt-BR" : "en"}>
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );

  return (
    <header className={s.header} data-scrolled={scrolled || open}>
      <div className={`container ${s.bar}`}>
        <a href="#top" className={s.brand} onClick={closeMenu} aria-label="BouladoS — home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${word.src}-480.webp`} srcSet={`${word.src}-240.webp 1x, ${word.src}-480.webp 2x`} width={136} height={Math.round((136 * word.height) / word.width)} alt="BouladoS" />
        </a>

        <nav className={s.nav} aria-label="Main">
          {sections.map((id) => (
            <a key={id} href={`#${id}`} onClick={closeMenu}>
              {t.nav[id]}
            </a>
          ))}
        </nav>

        <div className={s.actions}>
          {langSwitch}
          <DiscordButton label={t.discord.short} className={s.cta} />
          <button
            ref={toggleRef}
            type="button"
            className={s.toggle}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" ref={menuRef} className={s.menu} data-open={open} hidden={!open}>
        <nav aria-label="Mobile">
          {sections.map((id, i) => (
            <a key={id} href={`#${id}`} onClick={closeMenu} style={{ "--i": i } as React.CSSProperties}>
              <span className="label">0{i + 1}</span>
              {t.nav[id]}
            </a>
          ))}
        </nav>
        <div className={s.menuFoot}>
          <DiscordButton size="lg" />
          {langSwitch}
        </div>
      </div>
    </header>
  );
}
