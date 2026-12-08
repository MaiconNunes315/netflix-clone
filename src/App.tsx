import { useState } from "react";
import { HOME_ROWS, type RowDefinition } from "./api/tmdb";
import { Header } from "./components/Header/Header";
import { Hero } from "./components/Hero/Hero";
import { Row } from "./components/Row/Row";

function searchRow(query: string): RowDefinition {
  return { id: "busca", label: `Resultados para “${query}”`, path: "/search/multi", params: { query, include_adult: "false" } };
}

export default function App() {
  const [query, setQuery] = useState("");
  const results = query ? searchRow(query) : null;

  return (
    <>
      <Header onSearch={setQuery} />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <div className="rows">
          {results && <Row key={query} row={results} />}
          {HOME_ROWS.map((row) => (
            <Row key={row.id} row={row} />
          ))}
        </div>
      </main>
      <footer className="footer">
        <p>
          Projeto de estudo, sem fins comerciais. Dados e imagens fornecidos pela{" "}
          <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">
            TMDB
          </a>
          . Este produto usa a API da TMDB, mas não é endossado nem certificado pela TMDB.
        </p>
      </footer>
    </>
  );
}
