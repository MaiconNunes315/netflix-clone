/**
 * Proxy serverless (Vercel Functions, runtime Web padrão) para a API v3 da TMDB.
 * A chave fica em TMDB_API_KEY no servidor e nunca chega ao bundle do navegador.
 *
 * Uso: GET /api/tmdb?path=/movie/popular&language=pt-BR&page=1
 */
const TMDB_BASE = "https://api.themoviedb.org/3";
const ALLOWED_PATH = /^\/(trending|movie|tv|discover|search)(\/[a-z0-9_]+)*$/i;
const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", ...headers } });
export async function GET(request) {
    const apiKey = process.env.TMDB_API_KEY;
    if (!apiKey)
        return json(500, { error: "TMDB_API_KEY não configurada no servidor" });
    const incoming = new URL(request.url).searchParams;
    const path = incoming.get("path") ?? "";
    if (!ALLOWED_PATH.test(path))
        return json(400, { error: "Caminho não permitido" });
    const params = new URLSearchParams();
    for (const [key, value] of incoming) {
        if (key !== "path" && key !== "api_key")
            params.append(key, value);
    }
    params.set("api_key", apiKey);
    const upstream = await fetch(`${TMDB_BASE}${path}?${params.toString()}`);
    return new Response(upstream.body, {
        status: upstream.status,
        headers: {
            "content-type": upstream.headers.get("content-type") ?? "application/json",
            "cache-control": upstream.ok ? "public, s-maxage=600, stale-while-revalidate=3600" : "no-store",
        },
    });
}
