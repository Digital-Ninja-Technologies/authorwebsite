import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api, type Post } from "../api";
import { ErrorBox, Loading } from "../components/ui";
import { PostCard, PostMedia, categoryUrl, readTime } from "../components/blog";
import { Seo } from "../components/Seo";
import { fmtDate, sanitize, useAsync } from "../lib";

const PAGE = 6;

export default function Blog() {
  const { data, loading, error } = useAsync(() => api.getPosts());
  const [sp, setSp] = useSearchParams();
  const cat = sp.get("c") ?? "";
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const posts = data ?? [];
  const cats = useMemo(() => [...new Set(posts.map((p) => p.category).filter(Boolean))], [posts]);
  const filtering = !!cat || q.trim().length > 0;
  const matches = posts.filter((p) => (!cat || p.category === cat) && (!q.trim() || (p.title + " " + p.summary).toLowerCase().includes(q.toLowerCase())));
  const featured = posts.find((p) => p.featured) ?? posts[0];
  const popular = [...posts].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 3);
  const recent = posts.filter((p) => p !== featured);

  return (
    <>
      <Seo title="Blog" description="High-level posts on third-party risk for senior professionals." />
      <section className="blog-top">
        <div className="wrap">
          <div className="blog-bar">
            <nav className="cats" aria-label="Categories">
              <button className={!cat ? "on" : ""} onClick={() => setSp({})}>All</button>
              {cats.map((c) => <button key={c} className={cat === c ? "on" : ""} onClick={() => { setSp({ c }); setShown(PAGE); }}>{c}</button>)}
            </nav>
            <label className="blog-search"><span className="sr-only">Search articles</span>
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l5 5" /></svg>
              <input type="search" placeholder="Search articles" value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} />
            </label>
          </div>
        </div>
      </section>

      <div className="wrap blog">
        {loading && <Loading />}{error && <ErrorBox message={error} />}

        {!filtering && featured && (
          <section aria-label="Featured article" className="feat reveal">
            <Link to={`/blog/${featured.slug}`} className="feat__media"><PostMedia post={featured} /></Link>
            <div className="feat__text">
              <p className="eyebrow">Featured article</p>
              <Link to={categoryUrl(featured.category)} className="pcard__cat">{featured.category}</Link>
              <h2><Link to={`/blog/${featured.slug}`}>{featured.title}</Link></h2>
              <p className="muted">{featured.summary}</p>
              <p className="pcard__meta">{featured.author && `${featured.author} · `}{fmtDate(featured.published_at)} · {readTime(featured.body)} min read</p>
              <Link to={`/blog/${featured.slug}`} className="btn">Read article <span className="arw" aria-hidden="true">→</span></Link>
            </div>
          </section>
        )}

        {!filtering && popular.length > 0 && (
          <section className="popular" aria-labelledby="pop-h">
            <h2 id="pop-h" className="blog-h">Most popular</h2>
            <ol>
              {popular.map((p, i) => (
                <li key={p.id} className="reveal"><span className="popular__n">{String(i + 1).padStart(2, "0")}</span>
                  <div><h3><Link to={`/blog/${p.slug}`}>{p.title}</Link></h3><Link to={categoryUrl(p.category)} className="pcard__cat">{p.category}</Link></div></li>
              ))}
            </ol>
          </section>
        )}

        {data && (
          <section aria-labelledby="rec-h">
            <div className="blog-hrow"><h2 id="rec-h" className="blog-h">{filtering ? `${matches.length} ${matches.length === 1 ? "article" : "articles"}${cat ? ` in ${cat}` : ""}` : "Most recent"}</h2>
              {filtering && <button className="link-u" onClick={() => { setSp({}); setQ(""); }}>Clear filters</button>}</div>
            <div className="pgrid">{(filtering ? matches : recent).slice(0, shown).map((p) => <PostCard key={p.id} post={p} />)}</div>
            {(filtering ? matches : recent).length > shown && <div className="blog-more"><button className="btn secondary" onClick={() => setShown(shown + PAGE)}>Load more</button></div>}
            {filtering && !matches.length && <div className="state">Nothing matches that search.</div>}
            {!posts.length && <div className="state">Articles are coming soon.</div>}
          </section>
        )}
      </div>
    </>
  );
}

export function PostPage() {
  const { slug = "" } = useParams();
  const { data: p, loading, error } = useAsync(() => api.getPost(slug), [slug]);
  const { data: all } = useAsync(() => api.getPosts());
  if (loading) return <Loading />;
  if (error || !p) return <div className="container"><ErrorBox message={error ?? "Post not found"} /></div>;
  const url = location.href;
  const share = (base: string) => base + encodeURIComponent(url);
  const related = (all ?? []).filter((x: Post) => x.id !== p.id).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0, 3);
  return (
    <article>
      <Seo title={p.seo_title || p.title} description={p.seo_description || p.summary} image={p.cover_url} type="article"
        jsonLd={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.summary, datePublished: p.published_at, dateModified: p.updated_at, image: p.cover_url, author: p.author ? { "@type": "Person", name: p.author } : undefined }} />
      <header className="wrap post-head">
        <p className="crumbs"><Link to="/blog">Blog</Link> <span aria-hidden="true">/</span> <Link to={categoryUrl(p.category)}>{p.category}</Link></p>
        <h1>{p.title}</h1>
        {p.subtitle && <p className="lede">{p.subtitle}</p>}
        <p className="pcard__meta">{p.author && <>By <strong>{p.author}</strong> · </>}{fmtDate(p.published_at)} · {readTime(p.body)} min read</p>
      </header>
      <div className="wrap"><div className="post-hero"><PostMedia post={p} /></div></div>
      <div className="wrap post-body">
        <div className="prose" dangerouslySetInnerHTML={{ __html: sanitize(p.body) }} />
        <div className="row share"><span className="mono muted">Share</span>
          <a className="btn ghost small" target="_blank" rel="noopener noreferrer" href={share("https://www.linkedin.com/sharing/share-offsite/?url=")}>LinkedIn</a>
          <a className="btn ghost small" target="_blank" rel="noopener noreferrer" href={share("https://twitter.com/intent/tweet?url=")}>X</a>
        </div>
      </div>
      {related.length > 0 && (
        <section className="section" aria-labelledby="more-h"><div className="wrap">
          <div className="blog-hrow"><h2 id="more-h" className="blog-h">Keep reading</h2><Link to="/blog" className="link-u">All articles →</Link></div>
          <div className="pgrid">{related.map((r) => <PostCard key={r.id} post={r} />)}</div>
        </div></section>
      )}
    </article>
  );
}
