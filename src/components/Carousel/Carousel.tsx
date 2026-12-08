import { CaretLeft, CaretRight, Star } from "@phosphor-icons/react";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { imageUrl, type Title } from "../../api/tmdb";
import { scrollBehavior } from "../../lib/motion";
import "./carousel.scss";

type CarouselProps = {
  label: string;
  items: Title[];
};

const KIND_LABEL = { movie: "Filme", tv: "Série" } as const;

export function Carousel({ label, items }: CarouselProps) {
  const headingId = useId();
  const listId = useId();
  const trackRef = useRef<HTMLUListElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ start: el.scrollLeft <= 4, end: max <= 4 || el.scrollLeft >= max - 4 });
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [updateEdges, items.length]);

  const focusCard = (index: number) => {
    const next = Math.max(0, Math.min(items.length - 1, index));
    setActive(next);
    const card = cardRefs.current[next];
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: scrollBehavior() });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: items.length - 1,
    };
    const target = keys[e.key];
    if (target === undefined) return;
    e.preventDefault();
    focusCard(target);
  };

  const page = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: scrollBehavior() });
  };

  return (
    <section className="carousel" aria-labelledby={headingId} aria-roledescription="carrossel">
      <div className="carousel__head">
        <h2 id={headingId} className="carousel__title">
          {label}
        </h2>
        <p className="carousel__hint">Use ← → para navegar</p>
      </div>

      <div className="carousel__viewport">
        <button
          type="button"
          className="carousel__nav carousel__nav--prev"
          aria-label={`Títulos anteriores de ${label}`}
          aria-controls={listId}
          disabled={edges.start}
          onClick={() => page(-1)}
        >
          <CaretLeft weight="bold" aria-hidden />
        </button>

        <ul id={listId} ref={trackRef} className="carousel__track" onKeyDown={onKeyDown} onScroll={updateEdges}>
          {items.map((item, i) => {
            const src = imageUrl(item.backdropPath, "w500");
            return (
              <li key={`${item.kind}-${item.id}`} className="carousel__item">
                <a
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className="card"
                  href={`https://www.themoviedb.org/${item.kind}/${item.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={i === active ? 0 : -1}
                  onFocus={() => setActive(i)}
                >
                  {src && (
                    <img
                      className="card__img"
                      src={src}
                      srcSet={`${imageUrl(item.backdropPath, "w300")} 300w, ${src} 500w, ${imageUrl(item.backdropPath, "w780")} 780w`}
                      sizes="(min-width: 1200px) 20vw, (min-width: 800px) 28vw, (min-width: 500px) 42vw, 70vw"
                      width={500}
                      height={281}
                      loading="lazy"
                      decoding="async"
                      alt={item.title}
                    />
                  )}
                  <span className="card__overlay" aria-hidden="true">
                    <span className="card__name">{item.title}</span>
                    <span className="card__meta">
                      {KIND_LABEL[item.kind]}
                      {item.year && <> · {item.year}</>}
                      {item.rating !== null && item.rating > 0 && (
                        <>
                          {" · "}
                          <Star weight="fill" /> {item.rating.toFixed(1)}
                        </>
                      )}
                    </span>
                  </span>
                  <span className="visually-hidden"> (abre na TMDB em nova aba)</span>
                </a>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          className="carousel__nav carousel__nav--next"
          aria-label={`Próximos títulos de ${label}`}
          aria-controls={listId}
          disabled={edges.end}
          onClick={() => page(1)}
        >
          <CaretRight weight="bold" aria-hidden />
        </button>
      </div>
    </section>
  );
}
