import media from "@/data/media.json";
import type { MediaKey } from "@/content/data";

type Entry = { src: string; width: number; height: number; widths: number[]; formats: string[] };

export function mediaEntry(id: MediaKey): Entry {
  return media[id] as Entry;
}

export function srcSet(id: MediaKey, format: string) {
  const m = mediaEntry(id);
  return m.widths.map((w) => `${m.src}-${w}.${format} ${w}w`).join(", ");
}

export function placeholder(id: MediaKey) {
  return `${mediaEntry(id).src}-ph.webp`;
}

/** Fundo desfocado da própria imagem, para mídias em `contain` sem "caixa dentro de caixa". */
export function Backdrop({ id, className }: { id: MediaKey; className?: string }) {
  return <span className={className} style={{ backgroundImage: `url(${placeholder(id)})` }} aria-hidden="true" />;
}

export function largest(id: MediaKey, format = "webp") {
  const m = mediaEntry(id);
  return `${m.src}-${m.widths[m.widths.length - 1]}.${format}`;
}

type Props = {
  id: MediaKey;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  style?: React.CSSProperties;
};

/** <picture> com AVIF/WebP gerados por scripts/media.mjs. Sempre com width/height reais (sem CLS). */
export function Picture({ id, alt, sizes, priority, className, imgClassName, style }: Props) {
  const m = mediaEntry(id);
  const fallback = m.widths[Math.min(1, m.widths.length - 1)];
  return (
    <picture className={className}>
      {m.formats.includes("avif") && <source type="image/avif" srcSet={srcSet(id, "avif")} sizes={sizes} />}
      <source type="image/webp" srcSet={srcSet(id, "webp")} sizes={sizes} />
      <img
        src={`${m.src}-${fallback}.webp`}
        width={m.width}
        height={m.height}
        alt={alt}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={imgClassName}
        style={style}
      />
    </picture>
  );
}
