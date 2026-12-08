import { describe, expect, it } from "vitest";
import { TmdbConfigError, TmdbError } from "../api/tmdb";
import { errorMessage } from "./errorMessage";

describe("errorMessage", () => {
  it.each([
    [new TmdbError(401, ""), /chave da API/i],
    [new TmdbError(404, ""), /não encontrad/i],
    [new TmdbError(429, ""), /muitas requisições/i],
    [new TmdbError(503, ""), /indisponível/i],
    [new TmdbConfigError(), /\.env/],
    [new TypeError("Failed to fetch"), /conexão/i],
  ])("%s", (err, re) => {
    expect(errorMessage(err)).toMatch(re);
  });
});
