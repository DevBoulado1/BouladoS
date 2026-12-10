type Props = {
  id: string;
  index: string;
  kicker: string;
  title: string;
  accent: string;
  intro?: string;
  split?: boolean;
};

/** Padrão de abertura de seção: label mono "01 / WORK" → título com destaque em serifa itálica → intro. */
export function SectionHead({ id, index, kicker, title, accent, intro, split = true }: Props) {
  return (
    <header className={`section-head ${split && intro ? "split" : ""}`}>
      <p className="label" data-reveal>
        <span>{index} /</span> {kicker}
      </p>
      <h2 id={id} data-reveal style={{ "--i": 1 } as React.CSSProperties}>
        {title} <em className="accent-serif">{accent}</em>
      </h2>
      {intro && (
        <p className="lead" data-reveal style={{ "--i": 2 } as React.CSSProperties}>
          {intro}
        </p>
      )}
    </header>
  );
}
