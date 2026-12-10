"use client";

import { games, type Game } from "@/content/data";
import { ArrowUpRight } from "./Icons";
import { useLang } from "./LangProvider";
import { Backdrop, Picture } from "./Picture";
import { SectionHead } from "./SectionHead";
import s from "./Games.module.css";

function GameCard({ game, index }: { game: Game; index: number }) {
  const { lang, t } = useLang();
  const featured = game.featured;
  return (
    <article className={`${s.card} ${featured ? s.featured : ""}`} data-reveal style={{ "--i": index } as React.CSSProperties}>
      <a href={game.url} target="_blank" rel="noopener noreferrer" className={s.thumb} tabIndex={-1} aria-hidden="true" data-cursor={t.work.view}>
        {game.kind === "studio" && <Backdrop id={game.image} className={s.backdrop} />}
        <Picture
          id={game.image}
          alt=""
          sizes={featured ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 768px) 45vw, 100vw"}
          imgClassName={`${s.img} ${game.kind === "studio" ? s.studioImg : ""}`}
        />
      </a>
      <div className={s.body}>
        <div className={s.tags}>
          {featured && <span className={`${s.tag} ${s.tagAccent}`}>{t.games.featured}</span>}
          <span className={s.tag}>{game.kind === "studio" ? t.games.studio : t.games.game}</span>
        </div>
        <h3 className={s.name}>{game.name}</h3>

        <ul className={s.metrics}>
          {game.metrics.map((m) => (
            <li key={m.en}>{m[lang]}</li>
          ))}
        </ul>

        <div className={s.roles}>
          <p className="label">{t.games.roles}</p>
          <ul>
            {game.roles.map((role) => (
              <li key={role} className="chip">
                {role}
              </li>
            ))}
          </ul>
        </div>

        {game.note && <p className={s.note}>{game.note[lang]}</p>}

        <a href={game.url} target="_blank" rel="noopener noreferrer" className={`text-link ${s.link}`}>
          {t.games.open}
          <ArrowUpRight size={16} />
          <span className="sr-only">: {game.name}</span>
        </a>
      </div>
    </article>
  );
}

export function Games() {
  const { t } = useLang();
  return (
    <section id="games" className={`section ${s.section}`} aria-labelledby="games-title">
      <div className="container">
        <SectionHead id="games-title" index={t.games.index} kicker={t.games.kicker} title={t.games.title} accent={t.games.titleAccent} intro={t.games.intro} />
        <div className={s.grid}>
          {games.map((game, i) => (
            <GameCard key={game.id} game={game} index={i} />
          ))}
        </div>
        <p className={s.caption}>{t.games.caption}</p>
      </div>
    </section>
  );
}
