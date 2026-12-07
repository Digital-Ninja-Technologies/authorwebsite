import { Link, useOutletContext } from "react-router-dom";
import { api, type SiteSettings } from "../api";
import { BookCard, Endorsements } from "../components/ui";
import { Seo } from "../components/Seo";
import { fmtDate, useAsync } from "../lib";
import { track } from "../analytics";

export default function Home() {
  const { site } = useOutletContext<{ site: SiteSettings | null }>();
  const { data } = useAsync(() => Promise.all([api.getBooks(), api.getEndorsements(), api.getEpisodes(), api.getPosts()]));
  const [books, endorsements, episodes, posts] = data ?? [[], [], [], []];
  const featured = books[0];
  const consulting = site?.consulting_label ?? "Consulting";
  return (
    <>
      <Seo title={`${site?.author_name ?? "Author"} | Third-party risk management`} description={site?.tagline} />
      <section className="hero">
        <div className="container">
          <p className="eyebrow">Third-party risk management</p>
          <h1>{site?.author_name ?? " "}</h1>
          <p className="lead">{site?.tagline}</p>
          <div className="row">
            <Link to="/consulting" className="btn" onClick={() => track("consulting_cta_click", { from: "home_hero" })}>{consulting}</Link>
            <Link to="/books" className="btn secondary">Browse books</Link>
          </div>
        </div>
      </section>

      {featured && (
        <section className="section">
          <div className="container book-detail">
            <img src={featured.cover_url} alt={`Cover of ${featured.title}`} />
            <div>
              <p className="eyebrow">Featured book</p>
              <h2>{featured.title}</h2>
              <p className="muted">{featured.description}</p>
              <Link to={`/books/${featured.slug}`} className="btn">View book</Link>
            </div>
          </div>
        </section>
      )}

      <Endorsements items={endorsements} />

      <section className="section">
        <div className="container two-col">
          <div>
            <p className="eyebrow">About</p>
            <h2>Meet the author</h2>
            <p className="muted">{site?.author_bio.slice(0, 220)}{(site?.author_bio.length ?? 0) > 220 ? "…" : ""}</p>
            <Link to="/author" className="btn ghost">More about the author</Link>
          </div>
          <div>
            <p className="eyebrow">Latest</p>
            {episodes[0] && (
              <div className="list-item" style={{ paddingTop: 0 }}>
                <span className="muted">Podcast · {fmtDate(episodes[0].published_at)}</span>
                <h3><Link to={`/podcast/${episodes[0].id}`}>{episodes[0].title}</Link></h3>
              </div>
            )}
            {posts.slice(0, 2).map((p) => (
              <div className="list-item" key={p.id}>
                <span className="muted">Article · {fmtDate(p.published_at)}</span>
                <h3><Link to={`/blog/${p.slug}`}>{p.title}</Link></h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container narrow">
          <h2>Need help with third-party risk?</h2>
          <p className="muted">Tell me what you are working on and I will come back to you.</p>
          <Link to="/consulting" className="btn">{consulting}</Link>
        </div>
      </section>
    </>
  );
}
