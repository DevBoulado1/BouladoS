"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { works, type Work as WorkItem, type WorkCategory } from "@/content/data";
import { gsap, hasFinePointer, prefersReducedMotion } from "@/lib/motion";
import { ArrowUpRight, PlayIcon } from "./Icons";
import { useLang } from "./LangProvider";
import { Lightbox } from "./Lightbox";
import { Backdrop, Picture } from "./Picture";
import { SectionHead } from "./SectionHead";
import s from "./Work.module.css";

type Filter = "all" | WorkCategory;

/** Classe de largura na grade de 12 colunas (design.md §7). */
function spanFor(item: WorkItem, list: WorkItem[]) {
  if (item.featured) return s.full;
  if (item.category === "environment") return s.half;
  const assets = list.filter((w) => w.category === "asset");
  const i = assets.indexOf(item);
  const rest = assets.length % 3;
  // Última linha incompleta de assets ocupa a largura toda (2 → metades, 1 → inteira).
  if (rest && i >= assets.length - rest) return rest === 2 ? s.half : s.full;
  return s.third;
}

function WorkCard({ item, index, list, onOpen }: { item: WorkItem; index: number; list: WorkItem[]; onOpen: () => void }) {
  const { lang, t } = useLang();
  const card = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const isAsset = item.category === "asset";

  // Vídeo: toca mudo no hover (mouse) ou quando entra na tela (toque).
  useEffect(() => {
    const v = video.current;
    if (!v || prefersReducedMotion()) return;
    if (hasFinePointer()) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.6 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const fine = () => hasFinePointer() && !prefersReducedMotion();
  const onEnter = () => {
    if (fine()) video.current?.play().catch(() => {});
  };
  const onLeave = () => {
    const el = card.current;
    if (el) {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    }
    video.current?.pause();
  };
  const onMove = (e: React.PointerEvent) => {
    if (!fine() || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    card.current.style.setProperty("--mx", `${x * 100}%`);
    card.current.style.setProperty("--my", `${y * 100}%`);
    const max = item.featured ? 1.5 : 4;
    card.current.style.setProperty("--rx", `${(0.5 - y) * max}deg`);
    card.current.style.setProperty("--ry", `${(x - 0.5) * max}deg`);
  };

  const sizes = item.featured
    ? "(min-width: 1360px) 1280px, 100vw"
    : isAsset
      ? "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      : "(min-width: 640px) 50vw, 100vw";

  return (
    <article
      ref={card}
      className={`${s.card} ${spanFor(item, list)} ${isAsset ? s.asset : ""} ${item.featured ? s.featured : ""}`}
      style={{ "--i": index } as React.CSSProperties}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onPointerMove={onMove}
    >
      <button type="button" className={s.open} onClick={onOpen} data-cursor={t.work.view} aria-haspopup="dialog">
        <span className={s.frame}>
          <span className={s.parallax} data-parallax>
            {isAsset && <Backdrop id={item.image} className={s.backdrop} />}
            <Picture id={item.image} alt="" sizes={sizes} imgClassName={s.img} />
            {item.video && (
              <video ref={video} className={s.video} muted loop playsInline preload="none" aria-hidden="true">
                <source src={item.video.webm} type="video/webm" />
                <source src={item.video.mp4} type="video/mp4" />
              </video>
            )}
          </span>
          <span className={s.badges}>
            {item.featured && <span className={`${s.badge} ${s.badgeAccent}`}>{t.work.featured} · {item.origin[lang]}</span>}
            {item.video && (
              <span className={s.badge}>
                <PlayIcon size={10} /> {t.work.video}
              </span>
            )}
          </span>
          <span className={s.sheen} aria-hidden="true" />
        </span>
        <span className={s.meta}>
          <span className={s.metaText}>
            <span className="label">
              {t.work.filters[item.category]} · {item.origin[lang]}
            </span>
            <span className={s.title}>{item.title}</span>
          </span>
          <span className={s.arrow} aria-hidden="true">
            <ArrowUpRight size={18} />
          </span>
        </span>
      </button>
    </article>
  );
}

export function Work() {
  const { t } = useLang();
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  const categories = useMemo(() => (["environment", "asset"] as const).filter((c) => works.some((w) => w.category === c)), []);
  const visible = useMemo(() => (filter === "all" ? works : works.filter((w) => w.category === filter)), [filter]);

  // Paralaxe leve (≤ 8%) nas mídias dos cards.
  useEffect(() => {
    if (prefersReducedMotion() || !grid.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -4 },
          { yPercent: 4, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    }, grid);
    return () => ctx.revert();
  }, [filter]);

  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="container">
        <SectionHead id="work-title" index={t.work.index} kicker={t.work.kicker} title={t.work.title} accent={t.work.titleAccent} intro={t.work.intro} />

        {categories.length > 1 && (
          <div className={s.filters} role="group" aria-label={t.work.filterLabel} data-reveal>
            {(["all", ...categories] as Filter[]).map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {t.work.filters[f]}
                <span className={s.count}>{f === "all" ? works.length : works.filter((w) => w.category === f).length}</span>
              </button>
            ))}
          </div>
        )}

        <div ref={grid} key={filter} className={s.grid}>
          {visible.map((item, i) => (
            <WorkCard key={item.id} item={item} index={i} list={visible} onOpen={() => setOpen(i)} />
          ))}
        </div>
      </div>

      <Lightbox items={visible} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </section>
  );
}
