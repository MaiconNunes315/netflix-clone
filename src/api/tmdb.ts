const TMDB_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/";
const LANGUAGE = "pt-BR";

export type TmdbConfig = {
  /** URL do proxy serverless (recomendado em produção: a chave fica no servidor). */
  proxyUrl?: string | undefined;
  /** Chave v3 da TMDB. ATENÇÃO: variáveis VITE_* vão para o bundle público. */
  apiKey?: string | undefined;
};

export type Params = Record<string, string>;

export class TmdbError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "TmdbError";
    this.status = status;
  }
}

export class TmdbConfigError extends Error {
  constructor() {
    super(
      "TMDB não configurada: defina VITE_TMDB_PROXY_URL (recomendado) ou VITE_TMDB_API_KEY no arquivo .env (veja .env.example).",
    );
    this.name = "TmdbConfigError";
  }
}

export function envConfig(): TmdbConfig {
  return {
    proxyUrl: import.meta.env.VITE_TMDB_PROXY_URL || undefined,
    apiKey: import.meta.env.VITE_TMDB_API_KEY || undefined,
  };
}

export function buildRequestUrl(path: string, params: Params, config: TmdbConfig): string {
  if (config.proxyUrl) {
    const qs = new URLSearchParams({ path, ...params, language: LANGUAGE });
    return `${config.proxyUrl}?${qs.toString()}`;
  }
  if (!config.apiKey) throw new TmdbConfigError();
  const qs = new URLSearchParams({ ...params, language: LANGUAGE, api_key: config.apiKey });
  return `${TMDB_BASE}${path}?${qs.toString()}`;
}

type FetchOptions = {
  config?: TmdbConfig;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
};

export async function tmdbFetch<T>(path: string, params: Params = {}, opts: FetchOptions = {}): Promise<T> {
  const { config = envConfig(), fetchImpl = fetch, signal } = opts;
  const res = await fetchImpl(buildRequestUrl(path, params, config), { signal: signal ?? null });
  if (!res.ok) {
    throw new TmdbError(res.status, `TMDB respondeu ${res.status}${res.statusText ? ` (${res.statusText})` : ""}`);
  }
  return (await res.json()) as T;
}

/* ---------- Modelo normalizado ---------- */

export type MediaKind = "movie" | "tv";

export type Title = {
  id: number;
  kind: MediaKind;
  title: string;
  overview: string;
  backdropPath: string | null;
  posterPath: string | null;
  year: string | null;
  rating: number | null;
};

export type RawTitle = {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  overview?: string;
  backdrop_path?: string | null;
  poster_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
};

export function normalizeTitle(raw: RawTitle, fallbackKind?: MediaKind): Title {
  const kind: MediaKind =
    raw.media_type === "tv" || raw.media_type === "movie"
      ? raw.media_type
      : (fallbackKind ?? (raw.title !== undefined ? "movie" : "tv"));
  const date = raw.release_date || raw.first_air_date || "";
  return {
    id: raw.id,
    kind,
    title: raw.title ?? raw.name ?? "Sem título",
    overview: raw.overview ?? "",
    backdropPath: raw.backdrop_path ?? null,
    posterPath: raw.poster_path ?? null,
    year: date ? date.slice(0, 4) : null,
    rating: typeof raw.vote_average === "number" ? Math.round(raw.vote_average * 10) / 10 : null,
  };
}

export type ImageSize = "w300" | "w500" | "w780" | "w1280" | "original";

export function imageUrl(path: string | null, size: ImageSize): string | null {
  return path ? `${IMAGE_BASE}${size}${path}` : null;
}

/* ---------- Fileiras da página inicial ---------- */

export type RowDefinition = { id: string; label: string; path: string; params?: Params; kind?: MediaKind };

export const HOME_ROWS: RowDefinition[] = [
  { id: "trending", label: "Em alta nesta semana", path: "/trending/all/week" },
  { id: "movies", label: "Filmes populares", path: "/movie/popular", kind: "movie" },
  { id: "series", label: "Séries populares", path: "/tv/popular", kind: "tv" },
  { id: "adventure", label: "Aventura", path: "/discover/movie", params: { with_genres: "12" }, kind: "movie" },
  { id: "animation", label: "Animação", path: "/discover/movie", params: { with_genres: "16" }, kind: "movie" },
];

export async function fetchRow(row: RowDefinition, opts: FetchOptions = {}): Promise<Title[]> {
  const data = await tmdbFetch<{ results?: RawTitle[] }>(row.path, row.params ?? {}, opts);
  return (data.results ?? [])
    .filter((r) => r.media_type !== "person")
    .map((r) => normalizeTitle(r, row.kind))
    .filter((t) => t.backdropPath !== null);
}
