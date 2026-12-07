import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { ErrorBox, Loading } from "../components/ui";
import { Seo } from "../components/Seo";
import { fmtDate, sanitize, useAsync } from "../lib";

export default function Blog() {
  const { data, loading, error } = useAsync(() => api.getPosts());
  return (
    <section className="section">
      <Seo title="Blog" description="High-level posts on third-party risk for senior professionals." />
      <div className="container narrow">
        <p className="eyebrow">Blog</p><h1 style={{ fontSize: "2.4rem" }}>Articles</h1>
        {loading && <Loading />}{error && <ErrorBox message={error} />}
        {data?.map((p) => (
          <article className="list-item" key={p.id}>
            <span className="muted">{fmtDate(p.published_at)}</span>
            <h3><Link to={`/blog/${p.slug}`}>{p.title}</Link></h3>
            <p className="muted">{p.summary}</p>
          </article>
        ))}
        {data && !data.length && <div className="state">Articles are coming soon.</div>}
      </div>
    </section>
  );
}

export function PostPage() {
  const { slug = "" } = useParams();
  const { data: p, loading, error } = useAsync(() => api.getPost(slug), [slug]);
  if (loading) return <Loading />;
  if (error || !p) return <div className="container"><ErrorBox message={error ?? "Post not found"} /></div>;
  const url = location.href;
  const share = (base: string) => base + encodeURIComponent(url);
  return (
    <article className="section"><div className="container">
      <Seo title={p.seo_title || p.title} description={p.seo_description || p.summary} image={p.cover_url} type="article"
        jsonLd={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.summary, datePublished: p.published_at, dateModified: p.updated_at, image: p.cover_url }} />
      <div className="narrow">
        <p className="eyebrow">{fmtDate(p.published_at)}</p>
        <h1 style={{ fontSize: "2.4rem" }}>{p.title}</h1>
        {p.subtitle && <p className="muted lead">{p.subtitle}</p>}
      </div>
      {p.cover_url && <img src={p.cover_url} alt="" style={{ borderRadius: 6, margin: "1.5rem 0", maxHeight: 420, width: "100%", objectFit: "cover" }} />}
      <div className="prose" dangerouslySetInnerHTML={{ __html: sanitize(p.body) }} />
      <div className="row" style={{ marginTop: "2.5rem" }}>
        <span className="muted">Share:</span>
        <a className="btn ghost small" target="_blank" rel="noopener noreferrer" href={share("https://www.linkedin.com/sharing/share-offsite/?url=")}>LinkedIn</a>
        <a className="btn ghost small" target="_blank" rel="noopener noreferrer" href={share("https://twitter.com/intent/tweet?url=")}>X</a>
      </div>
      <p style={{ marginTop: "2rem" }}><Link to="/blog">← All articles</Link></p>
    </div></article>
  );
}
