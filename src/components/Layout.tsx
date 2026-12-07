import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { api, type SiteSettings } from "../api";
import { track, trackPage } from "../analytics";

export function SiteContext() {
  const [site, setSite] = useState<SiteSettings | null>(null);
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => { api.getSite().then(setSite).catch(() => {}); }, []);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); trackPage(loc.pathname); }, [loc.pathname]);
  useEffect(() => { if (site) document.documentElement.dataset.theme = site.theme; }, [site]);
  const name = site?.author_name ?? "Author";
  const consulting = site?.consulting_label ?? "Consulting";
  const cta = () => track("consulting_cta_click", { from: loc.pathname });

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="container nav">
          <Link to="/" className="wordmark">{name}</Link>
          <Link to="/consulting" className="btn small mobile-cta" onClick={cta}>{consulting}</Link>
          <button className="menu-toggle" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
          <nav id="nav-links" className={`nav-links${open ? " open" : ""}`} aria-label="Main">
            <NavLink to="/books">Books</NavLink>
            <NavLink to="/author">Author</NavLink>
            <NavLink to="/podcast">Podcast</NavLink>
            <NavLink to="/blog">Blog</NavLink>
            <NavLink to="/consulting" className="cta" onClick={cta}>{consulting}</NavLink>
          </nav>
        </div>
      </header>
      <main id="main"><Outlet context={{ site }} /></main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <span>© {new Date().getFullYear()} {name}</span>
          <span>{site?.social_links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" style={{ marginLeft: "1rem" }}>{l.label}</a>)}</span>
        </div>
      </footer>
    </>
  );
}
