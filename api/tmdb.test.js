// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./tmdb";
const call = (qs) => GET(new Request(`https://app.test/api/tmdb?${qs}`));
describe("proxy /api/tmdb", () => {
    beforeEach(() => {
        vi.stubEnv("TMDB_API_KEY", "segredo");
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('{"results":[]}', { status: 200 })));
    });
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });
    it("encaminha para a TMDB injetando a chave do servidor", async () => {
        const res = await call("path=%2Fmovie%2Fpopular&language=pt-BR&page=2");
        expect(res.status).toBe(200);
        const url = new URL(vi.mocked(fetch).mock.calls[0][0]);
        expect(url.origin + url.pathname).toBe("https://api.themoviedb.org/3/movie/popular");
        expect(url.searchParams.get("api_key")).toBe("segredo");
        expect(url.searchParams.get("page")).toBe("2");
        expect(url.searchParams.has("path")).toBe(false);
        expect(res.headers.get("cache-control")).toMatch(/s-maxage/);
    });
    it("recusa caminhos fora da lista permitida", async () => {
        expect((await call("path=%2Faccount%2F1")).status).toBe(400);
        expect((await call("path=%2Fmovie%2F..%2F..%2Fx")).status).toBe(400);
        expect(fetch).not.toHaveBeenCalled();
    });
    it("ignora api_key enviada pelo cliente", async () => {
        await call("path=%2Ftv%2Fpopular&api_key=hack");
        const url = new URL(vi.mocked(fetch).mock.calls[0][0]);
        expect(url.searchParams.getAll("api_key")).toEqual(["segredo"]);
    });
    it("responde 500 sem chave configurada", async () => {
        vi.stubEnv("TMDB_API_KEY", "");
        expect((await call("path=%2Ftv%2Fpopular")).status).toBe(500);
    });
    it("propaga o status de erro da TMDB", async () => {
        vi.mocked(fetch).mockResolvedValueOnce(new Response("{}", { status: 404 }));
        expect((await call("path=%2Fmovie%2F999")).status).toBe(404);
    });
});
