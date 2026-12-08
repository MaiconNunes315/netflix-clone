import { ArrowDown, ArrowClockwise, Info, Star } from "@phosphor-icons/react";
import { useMemo } from "react";
import { fetchRow, imageUrl, TmdbConfigError, type Title } from "../../api/tmdb";
import { useAsync } from "../../hooks/useAsync";
import { errorMessage } from "../../lib/errorMessage";
import "./hero.scss";

const HERO_ROW = { id: "hero", label: "Destaque", path: "/trending/all/day" };

function pickFeatured(items: Title[]): Title | undefined {
  const candidates = items.filter((t) => t.overview).slice(0, 10);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function Hero() {
  const state = useAsync((signal) => fetchRow(HERO_ROW, { signal }));
  const featured = useMemo(() => (state.status === "success" ? pickFeatured(state.data) : undefined), [state.data, state.status]);

  if (state.status === "loading") {
    return (
      <section className="hero hero--loading" aria-busy="true" aria-label="Destaque">
        <span className="visually-hidden">Carregando destaque…</span>
      </section>
    );
  }

  if (state.status === "error" || !featured) {
    const isConfig = state.error instanceof TmdbConfigError;
    return (
      <section className="hero hero--empty" aria-label="Destaque">
        <div className="hero__content" role={state.error ? "alert" : undefined}>
          <p className="hero__eyebrow">{isConfig ? "Configuração necessária" : "Ops"}</p>
          <h1 className="hero__title">{isConfig ? "Conecte a TMDB" : "Não deu para carregar o destaque"}</h1>
          <p className="hero__overview">{state.error ? errorMessage(state.error) : "Nenhum destaque disponível agora."}</p>
          {state.error && !isConfig && (
            <div className="hero__actions">
              <button type="button" className="btn btn--primary" onClick={state.retry}>
                <ArrowClockwise aria-hidden weight="bold" /> Tentar de novo
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  const src = imageUrl(featured.backdropPath, "w1280");

  return (
    <section className="hero" aria-labelledby="hero-title">
      {src && (
        <img
          className="hero__bg"
          src={src}
          srcSet={`${imageUrl(featured.backdropPath, "w780")} 780w, ${src} 1280w, ${imageUrl(featured.backdropPath, "original")} 1920w`}
          sizes="100vw"
          alt=""
          decoding="async"
        />
      )}
      <div className="hero__content">
        <p className="hero__eyebrow">
          <span className="hero__tag">{featured.kind === "tv" ? "Série" : "Filme"}</span>
          Em alta hoje
          {featured.year && <> · {featured.year}</>}
          {featured.rating !== null && featured.rating > 0 && (
            <>
              {" · "}
              <Star aria-hidden weight="fill" className="hero__star" />
              <span className="visually-hidden">Nota</span> {featured.rating.toFixed(1)}
            </>
          )}
        </p>
        <h1 id="hero-title" className="hero__title">
          {featured.title}
        </h1>
        <p className="hero__overview">{featured.overview}</p>
        <div className="hero__actions">
          <a
            className="btn btn--primary"
            href={`https://www.themoviedb.org/${featured.kind}/${featured.id}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Info aria-hidden weight="bold" /> Ver detalhes
            <span className="visually-hidden"> (abre na TMDB em nova aba)</span>
          </a>
          <a className="btn btn--ghost" href="#trending">
            <ArrowDown aria-hidden weight="bold" /> Explorar
          </a>
        </div>
      </div>
    </section>
  );
}
