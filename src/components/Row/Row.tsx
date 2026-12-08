import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";
import { useId, type ReactNode } from "react";
import { fetchRow, type RowDefinition, type Title } from "../../api/tmdb";
import { useAsync } from "../../hooks/useAsync";
import { useInView } from "../../hooks/useInView";
import { errorMessage } from "../../lib/errorMessage";
import { Carousel } from "../Carousel/Carousel";
import "./row.scss";

type RowProps = {
  row: RowDefinition;
  loader?: (signal: AbortSignal) => Promise<Title[]>;
};

const SKELETON_COUNT = 6;

function Pending({ label, children, busy }: { label: string; children: ReactNode; busy?: boolean }) {
  const headingId = useId();
  return (
    <section className="carousel row-state" aria-labelledby={headingId} aria-busy={busy || undefined}>
      <div className="carousel__head">
        <h2 id={headingId} className="carousel__title">
          {label}
        </h2>
      </div>
      {children}
    </section>
  );
}

export function Row({ row, loader }: RowProps) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const load = loader ?? ((signal: AbortSignal) => fetchRow(row, { signal }));
  // Só dispara a requisição quando a fileira chega perto da tela.
  const state = useAsync((signal) => (inView ? load(signal) : new Promise<Title[]>(() => {})), [inView]);

  return (
    <div ref={ref} id={row.id} className="row">
      {state.status === "loading" && (
        <Pending label={row.label} busy>
          <span className="visually-hidden">Carregando {row.label}…</span>
          <ul className="carousel__track row-state__skeleton" aria-hidden="true">
            {Array.from({ length: SKELETON_COUNT }, (_, i) => (
              <li key={i} className="skeleton" />
            ))}
          </ul>
        </Pending>
      )}

      {state.status === "error" && (
        <Pending label={row.label}>
          <div className="row-state__error" role="alert">
            <WarningCircle aria-hidden weight="duotone" />
            <p>{errorMessage(state.error)}</p>
            <button type="button" className="btn btn--ghost" onClick={state.retry}>
              <ArrowClockwise aria-hidden weight="bold" /> Tentar de novo
            </button>
          </div>
        </Pending>
      )}

      {state.status === "success" &&
        (state.data.length > 0 ? (
          <Carousel label={row.label} items={state.data} />
        ) : (
          <Pending label={row.label}>
            <p className="row-state__empty">Nenhum título disponível agora.</p>
          </Pending>
        ))}
    </div>
  );
}
