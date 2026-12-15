import { Link, useOutletContext } from "react-router-dom";
import type { SiteSettings } from "../api";
import { Seo } from "../components/Seo";

export default function Author() {
  const { site } = useOutletContext<{ site: SiteSettings | null }>();
  if (!site) return null;
  return (
    <section className="section au">
      <Seo title="Author" description={site.tagline} />
      <div className="container au__grid">
        {site.author_photo_url
          ? <img className="author-photo au__photo" src={site.author_photo_url} alt={`Portrait of ${site.author_name}`} />
          : <div className="author-photo au__photo" role="img" aria-label="Author photo placeholder" />}
        <div className="au__body">
          <p className="eyebrow">Author</p>
          <h1>{site.author_name}</h1>
          {site.tagline && <p className="au__tag">{site.tagline}</p>}
          <p className="au__bio">{site.author_bio}</p>
          {site.author_experience.length > 0 && (
            <div className="au__exp"><h2 className="au__h">Experience</h2><ul>{site.author_experience.map((x) => <li key={x}>{x}</li>)}</ul></div>
          )}
          <div className="au__actions">
            <Link to="/consulting" className="btn">{site.consulting_label}</Link>
            {site.social_links.map((l) => <a key={l.url} className="btn ghost small" href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
          </div>
        </div>
      </div>
    </section>
  );
}
