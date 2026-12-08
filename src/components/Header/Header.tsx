import { List, MagnifyingGlass, X } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { HOME_ROWS } from "../../api/tmdb";
import { Logo } from "../Brand/Logo";
import "./header.scss";

type HeaderProps = {
  onSearch: (query: string) => void;
};

const NAV = HOME_ROWS.map((r) => ({ href: `#${r.id}`, label: r.label }));

export function Header({ onSearch }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const menuId = useId();
  const searchId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(query.trim());
  };

  const clear = () => {
    setQuery("");
    onSearch("");
    setSearchOpen(false);
  };

  return (
    <header className={`header ${scrolled ? "header--solid" : ""}`}>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <a href="#" className="header__brand" aria-label="Lanterna — início">
        <Logo />
      </a>

      <nav className="header__nav" aria-label="Seções">
        <div className="header__menu" ref={menuRef}>
          <button
            type="button"
            className="header__menu-btn"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X aria-hidden weight="bold" /> : <List aria-hidden weight="bold" />}
            Navegar
          </button>
          <ul id={menuId} className="header__links" data-open={menuOpen}>
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <form role="search" className={`search ${searchOpen || query ? "search--open" : ""}`} onSubmit={submit}>
        <button
          type={searchOpen ? "submit" : "button"}
          className="search__toggle"
          aria-label={searchOpen ? "Buscar" : "Abrir busca"}
          aria-expanded={searchOpen}
          aria-controls={searchId}
          onClick={(e) => {
            if (!searchOpen) {
              e.preventDefault();
              setSearchOpen(true);
            }
          }}
        >
          <MagnifyingGlass aria-hidden weight="bold" />
        </button>
        <label htmlFor={searchId} className="visually-hidden">
          Buscar filmes e séries
        </label>
        <input
          ref={inputRef}
          id={searchId}
          className="search__input"
          type="search"
          placeholder="Filmes, séries…"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && clear()}
          onBlur={() => !query && setSearchOpen(false)}
        />
        {query && (
          <button type="button" className="search__clear" aria-label="Limpar busca" onClick={clear}>
            <X aria-hidden weight="bold" />
          </button>
        )}
      </form>
    </header>
  );
}
