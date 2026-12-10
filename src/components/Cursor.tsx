"use client";

import { useEffect, useRef, useState } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

/**
 * Seguidor discreto do cursor (o cursor nativo continua visível).
 * Sobre elementos com [data-cursor="Texto"] vira um círculo com o rótulo.
 * Só com mouse real; desligado no toque e com movimento reduzido.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return;
    const el = ref.current!;
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let raf = 0;
    let seen = false;

    const loop = () => {
      pos.x += (target.x - pos.x) * 0.2;
      pos.y += (target.y - pos.y) * 0.2;
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      // Para de agendar quadros quando alcança o mouse.
      raf = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.3 ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!seen) {
        seen = true;
        pos.x = target.x;
        pos.y = target.y;
        setEnabled(true);
      }
      const hit = (e.target as Element | null)?.closest?.("[data-cursor]");
      setLabel(hit?.getAttribute("data-cursor") ?? "");
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onLeave = () => setEnabled(false);
    const onEnter = () => seen && setEnabled(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.documentElement.addEventListener("pointerenter", onEnter);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.removeEventListener("pointerenter", onEnter);
    };
  }, []);

  return (
    <div ref={ref} className="cursor" data-on={enabled} data-label={label ? "true" : "false"} aria-hidden="true">
      <span>{label}</span>
    </div>
  );
}
