"use client";

import { useEffect, useRef } from "react";
import type { Work } from "@/content/data";
import { lockScroll } from "@/lib/motion";
import { ArrowLeft, ArrowRight, CloseIcon } from "./Icons";
import { useLang } from "./LangProvider";
import { largest, Picture } from "./Picture";
import s from "./Lightbox.module.css";

type Props = {
  items: Work[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
};

/**
 * Visualizador em <dialog> modal: foco preso pelo navegador, Esc fecha,
 * setas do teclado e swipe navegam, e o foco volta ao card de origem.
 */
export function Lightbox({ items, index, onIndex, onClose }: Props) {
  const { lang, t } = useLang();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const swipe = useRef<number | null>(null);
  const isOpen = index !== null;
  const item = isOpen ? items[index] : null;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (isOpen && !d.open) {
      const active = document.activeElement as HTMLElement | null;
      opener.current = active?.closest<HTMLElement>("button, a") ?? active;
      d.showModal();
      lockScroll(true);
    } else if (!isOpen && d.open) {
      d.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onDialogClose = () => {
      lockScroll(false);
      opener.current?.focus({ preventScroll: true });
      onClose();
    };
    d.addEventListener("close", onDialogClose);
    return () => d.removeEventListener("close", onDialogClose);
  }, [onClose]);

  const go = (step: number) => {
    if (index === null) return;
    onIndex((index + step + items.length) % items.length);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  };

  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-label={t.lightbox.label}
      onKeyDown={onKeyDown}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      data-lenis-prevent
    >
      {item && (
        <div className={s.inner}>
          <div className={s.top}>
            <p className="label">
              {String(index! + 1).padStart(2, "0")} {t.lightbox.of} {String(items.length).padStart(2, "0")}
            </p>
            <button type="button" className={s.icon} onClick={() => dialog.current?.close()} aria-label={t.lightbox.close} autoFocus>
              <CloseIcon size={20} />
            </button>
          </div>

          <figure
            className={s.stage}
            onPointerDown={(e) => (swipe.current = e.clientX)}
            onPointerUp={(e) => {
              if (swipe.current === null) return;
              const dx = e.clientX - swipe.current;
              swipe.current = null;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            }}
          >
            <div key={item.id} className={`${s.media} ${item.category === "asset" ? s.contain : ""}`}>
              {item.video ? (
                <video className={s.player} controls autoPlay muted loop playsInline poster={largest(item.image)} aria-label={item.alt[lang]}>
                  <source src={item.video.webm} type="video/webm" />
                  <source src={item.video.mp4} type="video/mp4" />
                </video>
              ) : (
                <Picture id={item.image} alt={item.alt[lang]} sizes="(min-width: 1400px) 1400px, 100vw" imgClassName={s.player} priority />
              )}
            </div>
            <figcaption className={s.caption}>
              <span className="label">
                {t.work.filters[item.category]} · {item.origin[lang]}
              </span>
              <span className={s.title}>{item.title}</span>
            </figcaption>
          </figure>

          {items.length > 1 && (
            <div className={s.nav}>
              <button type="button" className={s.icon} onClick={() => go(-1)} aria-label={t.lightbox.prev}>
                <ArrowLeft size={20} />
              </button>
              <button type="button" className={s.icon} onClick={() => go(1)} aria-label={t.lightbox.next}>
                <ArrowRight size={20} />
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
