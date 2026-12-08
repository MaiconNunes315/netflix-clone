import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it } from "vitest";
import { makeTitles } from "../../test/fixtures";
import { Carousel } from "./Carousel";

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
  Element.prototype.scrollBy = () => {};
});

describe("Carousel", () => {
  const setup = () => {
    render(<Carousel label="Filmes populares" items={makeTitles(5)} />);
    return screen.getAllByRole("link");
  };

  it("deixa só um card no tab order (roving tabindex)", () => {
    const cards = setup();
    expect(cards.filter((c) => c.tabIndex === 0)).toHaveLength(1);
    expect(cards[0]).toHaveAttribute("tabindex", "0");
  });

  it("navega com setas, Home e End", async () => {
    const user = userEvent.setup();
    const cards = setup();
    cards[0]!.focus();
    await user.keyboard("{ArrowRight}");
    expect(cards[1]).toHaveFocus();
    await user.keyboard("{End}");
    expect(cards[4]).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(cards[4]).toHaveFocus();
    await user.keyboard("{Home}");
    expect(cards[0]).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(cards[0]).toHaveFocus();
    expect(cards[0]).toHaveAttribute("tabindex", "0");
  });

  it("Tab sai do carrossel após entrar nele", async () => {
    const user = userEvent.setup();
    const cards = setup();
    cards[0]!.focus();
    await user.keyboard("{ArrowRight}");
    await user.tab();
    expect(cards.some((c) => c === document.activeElement)).toBe(false);
    await user.tab({ shift: true });
    expect(cards[1]).toHaveFocus();
  });

  it("tem região rotulada e botões de rolagem com nome acessível", () => {
    setup();
    expect(screen.getByRole("region", { name: "Filmes populares" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /anteriores/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /próximos/i })).toBeInTheDocument();
  });

  it("carrega imagens sob demanda com texto alternativo", () => {
    setup();
    const img = screen.getByAltText("Título 1");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img.getAttribute("srcset")).toContain("w500");
  });
});
