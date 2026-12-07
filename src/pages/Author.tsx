import { Link, useOutletContext } from "react-router-dom";
import type { SiteSettings } from "../api";
import { Seo } from "../components/Seo";

export default function Author() {
  const { site } = useOutletContext<{ site: SiteSettings | null }>();
  if (!site) return null;
  return (
    <section className="section">
      <Seo title="Author" description={site.tagline} />
      <div className="container two-col" style={{ gridTemplateColumns: "minmax(220px, 360px) 1fr" }}>
        {site.author_photo_url
          ? <img className="author-photo" src={site.author_photo_url} alt={`Portrait of ${site.author_name}`} />
          : <div className="author-photo" role="img" aria-label="Author photo placeholder" />}
        <div>
          <p className="eyebrow">Author</p><h1 style={{ fontSize: "2.4rem" }}>{site.author_name}</h1>
          <p>{site.author_bio}</p>
          {site.author_experience.length > 0 && <><h3>Experience</h3><ul className="muted">{site.author_experience.map((x) => <li key={x}>{x}</li>)}</ul></>}
          <div className="row" style={{ margin: "1.5rem 0" }}>
            {site.social_links.map((l) => <a key={l.url} className="btn ghost small" href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
          </div>
          <Link to="/consulting" className="btn">{site.consulting_label}</Link>
        </div>
      </div>
    </section>
  );
}
