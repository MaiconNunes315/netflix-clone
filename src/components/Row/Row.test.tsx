import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TmdbError, type RowDefinition } from "../../api/tmdb";
import { makeTitles } from "../../test/fixtures";
import { Row } from "./Row";

const row: RowDefinition = { id: "movies", label: "Filmes populares", path: "/movie/popular" };

describe("Row", () => {
  it("mostra skeleton acessível enquanto carrega", () => {
    render(<Row row={row} loader={() => new Promise(() => {})} />);
    const region = screen.getByRole("region", { name: "Filmes populares" });
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText(/carregando/i)).toBeInTheDocument();
  });

  it("renderiza os títulos quando a requisição dá certo", async () => {
    render(<Row row={row} loader={async () => makeTitles(3)} />);
    expect(await screen.findAllByRole("link")).toHaveLength(3);
  });

  it("mostra erro amigável e tenta de novo", async () => {
    const user = userEvent.setup();
    const loader = vi.fn().mockRejectedValueOnce(new TmdbError(401, "x")).mockResolvedValueOnce(makeTitles(2));
    render(<Row row={row} loader={loader} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(/chave da API/i);
    await user.click(screen.getByRole("button", { name: /tentar de novo/i }));
    expect(await screen.findAllByRole("link")).toHaveLength(2);
  });

  it("informa quando não há títulos", async () => {
    render(<Row row={row} loader={async () => []} />);
    expect(await screen.findByText(/nenhum título/i)).toBeInTheDocument();
  });
});
