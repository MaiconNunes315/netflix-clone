import { TmdbConfigError, TmdbError } from "../api/tmdb";

export function errorMessage(err: Error): string {
  if (err instanceof TmdbConfigError) return err.message;
  if (err instanceof TmdbError) {
    if (err.status === 401) return "A chave da API da TMDB é inválida ou não foi enviada.";
    if (err.status === 404) return "Conteúdo não encontrado na TMDB.";
    if (err.status === 429) return "Muitas requisições em pouco tempo. Aguarde alguns segundos.";
    if (err.status >= 500) return "A TMDB está indisponível no momento.";
    return `Não foi possível carregar (erro ${err.status}).`;
  }
  return "Falha de conexão. Verifique sua internet e tente de novo.";
}
