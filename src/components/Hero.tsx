"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap, hasFinePointer, prefersReducedMotion } from "@/lib/motion";
import { DiscordButton } from "./DiscordButton";
import { ArrowRight, PauseIcon, PlayIcon } from "./Icons";
import { useLang } from "./LangProvider";
import { mediaEntry, srcSet } from "./Picture";
import s from "./Hero.module.css";

const Embers = dynamic(() => import("./Embers"), { ssr: false });

const VIDEOS = {
  desktop: { mp4: "/media/video/hero-desktop.mp4", webm: "/media/video/hero-desktop.webm" },
  mobile: { mp4: "/media/video/hero-mobile.mp4", webm: "/media/video/hero-mobile.webm" },
};
const MOBILE_QUERY = "(max-width: 767px) and (orientation: portrait)";

type Connection = { saveData?: boolean };

export function Hero() {
  const { t } = useLang();
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const embersLayer = useRef<HTMLDivElement>(null);

  const [source, setSource] = useState<(typeof VIDEOS)["desktop"] | null>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [embers, setEmbers] = useState<number>(0);

  const poster = mediaEntry("hero/poster");

  // Vídeo e WebGL só depois do evento load, para não disputar banda/CPU com o LCP (pôster + título).
  // Movimento reduzido / economia de dados: só o pôster. Telas pequenas: vídeo sem WebGL (design.md §11).
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const saveData = (navigator as Navigator & { connection?: Connection }).connection?.saveData;
    if (reduced || saveData) return;
    const small = window.matchMedia("(max-width: 767px)").matches;
    let idleId = 0;
    const start = () => {
      setSource(window.matchMedia(MOBILE_QUERY).matches ? VIDEOS.mobile : VIDEOS.desktop);
      if (small) return;
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 800));
      idleId = idle(() => setEmbers(520), { timeout: 2500 }) as number;
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      (window.cancelIdleCallback ?? window.clearTimeout)(idleId);
    };
  }, []);

  // Pausa vídeo e WebGL fora da tela ou com a aba oculta.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.02 });
    io.observe(el);
    const onVisibility = () => setInView(!document.hidden && el.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (inView && !paused) v.play().catch(() => {});
    else v.pause();
  }, [inView, paused, source]);

  // Halo de luz que segue o mouse (como uma tocha).
  useEffect(() => {
    const el = section.current;
    if (!el || !hasFinePointer() || prefersReducedMotion()) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--gx", `${e.clientX - r.left}px`);
      el.style.setProperty("--gy", `${e.clientY - r.top}px`);
      el.dataset.glow = "on";
    };
    const onLeave = () => (el.dataset.glow = "off");
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Saída ao rolar: vídeo escurece e aproxima, texto sobe e some, brasas sobem.
  useEffect(() => {
    if (prefersReducedMotion() || !section.current) return;
    const ctx = gsap.context(() => {
      const trigger = { trigger: section.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(media.current, { scale: 1.08, ease: "none", scrollTrigger: trigger });
      gsap.to(dim.current, { opacity: 0.7, ease: "none", scrollTrigger: trigger });
      gsap.to(content.current, { yPercent: -22, opacity: 0, ease: "none", scrollTrigger: { ...trigger, end: "75% top" } });
      gsap.to(embersLayer.current, { y: -140, ease: "none", scrollTrigger: trigger });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section id="top" ref={section} className={s.hero} aria-labelledby="hero-title" data-glow="off">
      <div ref={media} className={s.media}>
        <picture>
          <source media={MOBILE_QUERY} type="image/avif" srcSet={srcSet("hero/poster-mobile", "avif")} sizes="100vw" />
          <source media={MOBILE_QUERY} type="image/webp" srcSet={srcSet("hero/poster-mobile", "webp")} sizes="100vw" />
          <source type="image/avif" srcSet={srcSet("hero/poster", "avif")} sizes="100vw" />
          <source type="image/webp" srcSet={srcSet("hero/poster", "webp")} sizes="100vw" />
          <img
            className={s.poster}
            src={`${poster.src}-1920.webp`}
            width={poster.width}
            height={poster.height}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        {source && (
          <video
            ref={video}
            className={s.video}
            data-ready={ready}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label={t.hero.videoLabel}
            onPlaying={() => setReady(true)}
          >
            <source src={source.webm} type="video/webm" />
            <source src={source.mp4} type="video/mp4" />
          </video>
        )}
      </div>

      <div className={s.shade} aria-hidden="true" />
      <div ref={dim} className={s.dim} aria-hidden="true" />
      <div className={s.glow} aria-hidden="true" />
      <div ref={embersLayer} className={s.embers} aria-hidden="true">
        {embers > 0 && <Embers active={inView} count={embers} />}
      </div>

      <div ref={content} className={`container ${s.inner}`}>
        <p className={`label ${s.eyebrow}`}>
          <span className={s.dot} aria-hidden="true" />
          {t.hero.eyebrow}
        </p>
        <h1 id="hero-title" className={s.title}>
          <span className={s.mask}>
            <span className={s.name}>BouladoS</span>
          </span>
          <span className={s.mask}>
            <span className={s.role}>
              {t.hero.role} <em className="accent-serif">{t.hero.roleAccent}</em>
            </span>
          </span>
        </h1>
        <p className={s.line}>{t.hero.line}</p>
        <div className={s.ctas}>
          <DiscordButton size="lg" />
          <a href="#work" className="btn btn-secondary btn-lg">
            {t.hero.secondary}
            <ArrowRight size={18} className="arrow" />
          </a>
        </div>
      </div>

      <div className={`container ${s.bottom}`}>
        <p className={`label ${s.caption}`}>
          <span className={s.captionLine} aria-hidden="true" />
          {t.hero.caption}
        </p>
        <span className={`label ${s.scroll}`} aria-hidden="true">
          {t.hero.scroll}
          <span className={s.scrollBar} />
        </span>
        {source && (
          <button
            type="button"
            className={s.pause}
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? t.hero.play : t.hero.pause}
          >
            {paused ? <PlayIcon size={14} /> : <PauseIcon size={14} />}
          </button>
        )}
      </div>
    </section>
  );
}
