"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, hasFinePointer, prefersReducedMotion, setLenis } from "@/lib/motion";

/**
 * Camada global de movimento:
 * - Lenis (scroll suave) sincronizado com o ticker do GSAP/ScrollTrigger;
 * - entradas ao rolar para elementos com [data-reveal] (fade + 24px, com stagger por --i).
 * Com prefers-reduced-motion: sem Lenis e conteúdo visível imediatamente. No toque: rolagem nativa.
 */
export function Motion() {
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const root = document.documentElement;

    // --- Entradas ao rolar ---
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    let io: IntersectionObserver | null = null;
    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-in"));
    } else {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("is-in");
            io?.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
      );
      targets.forEach((el) => io!.observe(el));
    }
    root.classList.add("motion-ready");

    // --- Scroll suave (só com mouse; no toque a rolagem nativa já é suave) ---
    if (reduced) return () => io?.disconnect();
    if (!hasFinePointer()) {
      root.classList.add("native-smooth");
      return () => io?.disconnect();
    }
    const lenis = new Lenis({ lerp: 0.1, stopInertiaOnNavigate: true });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Âncoras internas: rolagem suave sem o salto nativo; foco vai para a seção (teclado/leitor de tela).
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      const hash = link?.getAttribute("href");
      if (!link || !hash || hash.length < 2) return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: hash === "#top" ? 0 : -72, force: true });
      history.replaceState(null, "", hash);
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);

    return () => {
      io?.disconnect();
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
