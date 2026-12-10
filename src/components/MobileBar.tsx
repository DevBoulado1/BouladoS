"use client";

import { useEffect, useState } from "react";
import { DiscordButton } from "./DiscordButton";
import { useLang } from "./LangProvider";
import s from "./MobileBar.module.css";

/** CTA Discord fixo no rodapé da tela, no celular, depois do hero e antes do contato (design.md §11). */
export function MobileBar() {
  const { t } = useLang();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    const contact = document.getElementById("contact");
    if (!hero || !contact) return;
    const state = { pastHero: false, atContact: false };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) state.pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        if (e.target === contact) state.atContact = e.isIntersecting;
      }
      setVisible(state.pastHero && !state.atContact);
    });
    io.observe(hero);
    io.observe(contact);
    return () => io.disconnect();
  }, []);

  return (
    <div className={s.bar} data-visible={visible} aria-hidden={!visible} inert={!visible}>
      <DiscordButton label={t.mobileBar} className={s.btn} />
    </div>
  );
}
