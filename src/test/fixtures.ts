import type { Title } from "../api/tmdb";

export const makeTitles = (n: number): Title[] =>
  Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    kind: "movie",
    title: `Título ${i + 1}`,
    overview: "Sinopse",
    backdropPath: `/b${i + 1}.jpg`,
    posterPath: null,
    year: "2024",
    rating: 7.5,
  }));
