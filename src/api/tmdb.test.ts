import { describe, expect, it, vi } from "vitest";
import { buildRequestUrl, normalizeTitle, tmdbFetch, TmdbError, imageUrl } from "./tmdb";

describe("buildRequestUrl", () => {
  it("usa o proxy quando configurado e não expõe a chave", () => {
    const url = buildRequestUrl("/movie/popular", { page: "1" }, { proxyUrl: "/api/tmdb", apiKey: "SEGREDO" });
    expect(url).toBe("/api/tmdb?path=%2Fmovie%2Fpopular&page=1&language=pt-BR");
    expect(url).not.toContain("SEGREDO");
  });

  it("chama a TMDB direto com api_key quando não há proxy", () => {
    const url = buildRequestUrl("/tv/popular", {}, { apiKey: "abc" });
    expect(url).toBe("https://api.themoviedb.org/3/tv/popular?language=pt-BR&api_key=abc");
  });

  it("lança erro de configuração sem proxy e sem chave", () => {
    expect(() => buildRequestUrl("/tv/popular", {}, {})).toThrow(/VITE_TMDB_API_KEY/);
  });
});

describe("tmdbFetch", () => {
  const config = { apiKey: "abc" };

  it("retorna o JSON quando res.ok", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({ results: [1] }), { status: 200 }));
    await expect(tmdbFetch("/x", {}, { config, fetchImpl })).resolves.toEqual({ results: [1] });
  });

  it("lança TmdbError com status quando a resposta não é ok", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 401, statusText: "Unauthorized" }));
    const err = await tmdbFetch("/x", {}, { config, fetchImpl }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TmdbError);
    expect((err as TmdbError).status).toBe(401);
  });

  it("repassa o AbortSignal para o fetch", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    const controller = new AbortController();
    await tmdbFetch("/x", {}, { config, fetchImpl, signal: controller.signal });
    expect(fetchImpl).toHaveBeenCalledWith(expect.any(String), { signal: controller.signal });
  });
});

describe("normalizeTitle", () => {
  it("normaliza filmes", () => {
    expect(
      normalizeTitle({ id: 1, title: "Duna", overview: "o", backdrop_path: "/b.jpg", poster_path: "/p.jpg", release_date: "2021-10-21", vote_average: 7.84 }),
    ).toEqual({ id: 1, kind: "movie", title: "Duna", overview: "o", backdropPath: "/b.jpg", posterPath: "/p.jpg", year: "2021", rating: 7.8 });
  });

  it("normaliza séries usando name e first_air_date", () => {
    const t = normalizeTitle({ id: 2, name: "Dark", overview: "", backdrop_path: null, poster_path: null, first_air_date: "2017-12-01", vote_average: 8.4 });
    expect(t).toMatchObject({ kind: "tv", title: "Dark", year: "2017", backdropPath: null });
  });

  it("respeita media_type explícito", () => {
    expect(normalizeTitle({ id: 3, title: "X", media_type: "tv" }).kind).toBe("tv");
  });
});

describe("imageUrl", () => {
  it("monta a URL com o tamanho pedido", () => {
    expect(imageUrl("/a.jpg", "w500")).toBe("https://image.tmdb.org/t/p/w500/a.jpg");
  });
  it("retorna null sem caminho", () => {
    expect(imageUrl(null, "w500")).toBeNull();
  });
});
