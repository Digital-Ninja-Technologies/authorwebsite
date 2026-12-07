import { Link, useOutletContext } from "react-router-dom";
import { api, type SiteSettings } from "../api";
import { Cover, Endorsements } from "../components/ui";
import { Seo } from "../components/Seo";
import { fmtDate, money, useAsync } from "../lib";
import { track } from "../analytics";

const chain = [
  ["You", "Risk appetite & oversight"],
  ["Tier 1", "Critical & important suppliers"],
  ["Tier 2", "Sub-processors & subcontractors"],
  ["Tier 3", "Fourth parties, cloud & data"],
];
const who = [
  ["Early career", "Entering the discipline", "You are moving into supplier risk, procurement, audit or compliance and need the whole lifecycle explained once, properly: intake, tiering, diligence, contract controls, monitoring and exit."],
  ["Practitioner", "Running the process now", "You already assess vendors and want better evidence, sharper questions and decisions you can defend when the regulator, the auditor or the board asks why."],
  ["Leadership & boards", "Owning the exposure", "You hold the risk appetite, the outsourcing register or the resilience plan and need the argument in plain terms, with the trade-offs and residual risk made explicit."],
];
const services = [
  ["Third-party risk programme design", "Frameworks, policy, tiering models and governance that a team will actually operate.", "Design"],
  ["Supplier due diligence & assurance", "Targeted reviews of critical vendors, including evidence testing and findings that hold up.", "Assurance"],
  ["Regulatory readiness", "Outsourcing and operational-resilience expectations, and preparation for examination.", "Compliance"],
  ["Fourth-party & concentration risk", "Mapping the chain, quantifying dependency and building exit and substitution plans.", "Resilience"],
  ["Briefings, training & board sessions", "Half-day sessions for risk committees, procurement and security teams.", "Enablement"],
];

export default function Home() {
  const { site } = useOutletContext<{ site: SiteSettings | null }>();
  const { data } = useAsync(() => Promise.all([api.getBooks(), api.getEndorsements(), api.getEpisodes(), api.getPosts()]));
  const [books, endorsements, episodes, posts] = data ?? [[], [], [], []];
  const consulting = site?.consulting_label ?? "Consulting";
  const name = site?.author_name ?? "";
  const minEbook = books.length ? Math.min(...books.map((b) => b.ebook_price)) : 0;
  const hardBooks = books.filter((b) => b.hardcopy_available);
  const setPrice = hardBooks.reduce((s, b) => s + b.hardcopy_price, 0);
  const cur = books[0]?.currency ?? "USD";
  const cta = (from: string) => () => track("consulting_cta_click", { from });

  return (
    <>
      <Seo title="TPRM | Third-party risk management: books, podcast & consulting" description={`${site?.tagline ?? ""} Books, a podcast and consulting on supplier risk, security governance and regulatory assurance.`} />

      {/* HERO */}
      <section className="hero" id="top">
        <div className="wrap hero__grid">
          <div>
            <p className="eyebrow">Practitioner series · eBook &amp; hardback</p>
            <h1>Most incidents arrive through a supplier. <em>Learn to see them coming.</em></h1>
            <p className="lede hero__lede">Practitioner-grade third-party risk management: the lifecycle, the evidence, the escalation paths and the regulatory expectations behind them. Written for the people who have to make the call, not just cite the framework.</p>
            <div className="hero__cta">
              <Link to="/consulting" className="btn" onClick={cta("home_hero")}>{consulting} <span className="arw" aria-hidden="true">→</span></Link>
              <Link to="/books" className="btn secondary">Browse books</Link>
            </div>
            <dl className="spec">
              <dt>Formats</dt><dd>E-copy · Hard copy</dd>
              <dt>Series</dt><dd>{books.length ? `${books.length} volumes` : "Practitioner Series"}</dd>
              <dt>Companion</dt><dd>Podcast, audio &amp; video</dd>
              <dt>Advisory</dt><dd>TPRM · Cybersecurity · GRC</dd>
            </dl>
            {name && <p className="byline"><span className="dot" aria-hidden="true" style={{ transform: "rotate(45deg)" }} /> <span>Written by <strong>{name}</strong></span></p>}
          </div>
          <div className="shelf" aria-hidden={books.length ? undefined : true}>
            {books.slice(0, 3).map((b, i) => <div className="shelf__item" key={b.id}><Cover book={b} index={i} /></div>)}
            <p className="mono shelf__cap">{books.length ? `Volumes I–${"I".repeat(Math.min(books.length, 3))} · eBook & hardback` : ""}</p>
          </div>
        </div>
      </section>

      {/* CHAIN */}
      <section className="chain" aria-label="Supplier chain and inherited exposure">
        <div className="wrap">
          <div className="chain__top"><p className="mono">Supplier chain · <strong>inherited risk</strong></p><p className="mono">Fourth-party exposure is not on your register</p></div>
          <div className="chain__track">
            {chain.map(([l, s], i) => (
              <span key={l} style={{ display: "contents" }}>
                {i > 0 && <span className="chain__line" aria-hidden="true" />}
                <div className="chain__node"><span className="chain__dot" aria-hidden="true" /><span className="chain__label">{l}</span><span className="chain__sub">{s}</span></div>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* WHO */}
      <section className="section" aria-labelledby="who-h">
        <div className="wrap">
          <div className="shead">
            <div><p className="eyebrow">Who it is written for</p><h2 id="who-h">Built for the work,<br />not the theory.</h2></div>
            <p className="shead__note">Structured guidance and worked scenarios for the three points on the career curve where third-party risk actually gets decided.</p>
          </div>
          <div className="who__grid">{who.map(([r, t, p]) => <article className="who__card reveal" key={r}><p className="mono">{r}</p><h3>{t}</h3><p>{p}</p></article>)}</div>
        </div>
      </section>

      {/* SERIES */}
      {books.length > 0 && (
        <section className="section" id="series" aria-labelledby="series-h">
          <div className="wrap">
            <div className="shead">
              <div><p className="eyebrow">The books</p><h2 id="series-h">{books.length === 3 ? "Three volumes," : "The series,"}<br />one lifecycle.</h2></div>
              <p className="mono shead__meta"><span>E-copy · Hard copy</span></p>
            </div>
            {books.map((b, i) => (
              <article className="vol reveal" key={b.id}>
                <Link to={`/books/${b.slug}`} className="cover-wrap"><Cover book={b} index={i} /></Link>
                <div className="vol__body">
                  <p className="vol__num mono">{b.series || "Book"}</p>
                  <h3>{b.title}{b.subtitle && <>: {b.subtitle}</>}</h3>
                  <p>{b.description}</p>
                  {b.contents.length > 0 && <ul className="vol__inside">{b.contents.slice(0, 6).map((c) => <li key={c}>{c}</li>)}</ul>}
                  <div className="vol__foot">
                    <Link className="btn" to={`/books/${b.slug}`}>Buy · from {money(b.ebook_price, b.currency)} <span className="arw" aria-hidden="true">→</span></Link>
                    {b.sample_chapter_html && <Link className="link-u" to={`/books/${b.slug}/sample`}>Read a free chapter <span aria-hidden="true">→</span></Link>}
                    <span className="tag">E-copy</span>{b.hardcopy_available && <span className="tag">Hard copy</span>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* FORMATS */}
      {books.length > 0 && (
        <section className="section" id="formats" aria-labelledby="formats-h">
          <div className="wrap">
            <div className="shead">
              <div><p className="eyebrow">Buy the books</p><h2 id="formats-h">One series,<br />three ways in.</h2></div>
              <p className="shead__note">Straight to buy: each format is priced on its own, and every book has a free chapter to read first.</p>
            </div>
            <div className="fmt__grid">
              <article className="fmt reveal">
                <div className="fmt__head"><p className="mono">E-copy</p></div>
                <h3>Single volume</h3>
                <p className="fmt__desc">Pick the volume you need now and read it straight away.</p>
                <p className="fmt__price">{money(minEbook, cur)} <small>per volume</small></p>
                <ul><li>PDF download</li><li>Delivered by email and on your order screen</li><li>Start reading in minutes</li></ul>
                <Link className="btn secondary wide" to="/books">Buy the e-copy</Link>
              </article>
              <article className="fmt fmt--feature reveal">
                <div className="fmt__head"><p className="mono">Hard copy</p><span className="fmt__badge">In print</span></div>
                <h3>Printed volumes</h3>
                <p className="fmt__desc">The books in print, posted to your address.</p>
                <p className="fmt__price">{hardBooks.length ? money(Math.min(...hardBooks.map((b) => b.hardcopy_price)), cur) : "Soon"} <small>per volume</small></p>
                <ul><li>Printed and bound</li><li>Posted to your address</li>{hardBooks.length > 1 && <li>Full set: {money(setPrice, cur)}</li>}</ul>
                <Link className="btn wide" to="/books">Order a hard copy <span className="arw" aria-hidden="true">→</span></Link>
              </article>
              <article className="fmt reveal">
                <div className="fmt__head"><p className="mono">Teams</p></div>
                <h3>Team &amp; training</h3>
                <p className="fmt__desc">For risk, procurement and security functions running onboarding, upskilling or assurance programmes.</p>
                <p className="fmt__price">Talk to me</p>
                <ul><li>Bulk copies</li><li>Workshop or half-day briefing</li><li>Custom scenario material</li></ul>
                <Link className="btn secondary wide" to="/consulting" onClick={cta("home_formats")}>Enquire</Link>
              </article>
            </div>
          </div>
        </section>
      )}

      <Endorsements items={endorsements} />

      {/* PODCAST */}
      <section className="section dark" id="podcast" aria-labelledby="pod-h">
        <div className="wrap">
          <div className="shead">
            <div><p className="eyebrow">The podcast</p><h2 id="pod-h">The conversations<br />behind the chapters.</h2></div>
            <p className="mono shead__meta"><span>Audio &amp; video</span><span>Chapter reviews, ~15 min</span></p>
          </div>
          <div className="pod__grid">
            <div className="pod__intro">
              <p>Each episode takes one topic from the books and pushes it into the messy part: emerging trends, live case studies, cybersecurity incidents, regulatory expectations and what good practice looks like when the deadline is Friday.</p>
              <div className="pod__links">
                {site?.youtube_channel_url && <a href={site.youtube_channel_url} target="_blank" rel="noopener noreferrer">▶ Watch on YouTube</a>}
                <Link to="/podcast">☰ All episodes</Link>
              </div>
            </div>
            <div>
              {episodes.slice(0, 4).map((e, i) => (
                <Link className="ep" to={`/podcast/${e.id}`} key={e.id}>
                  <span className="ep__num">EP {String(episodes.length - i).padStart(2, "0")}</span>
                  <span><span className="ep__title">{e.title}</span><span className="ep__meta"><span>{e.type === "video" ? "Video" : "Audio"}</span>{e.chapter && <span>{e.chapter}</span>}<span>{fmtDate(e.published_at)}</span></span></span>
                  <span className="ep__play" aria-hidden="true"><svg viewBox="0 0 9 11"><path d="M0 0l9 5.5L0 11z" /></svg></span>
                </Link>
              ))}
              {!episodes.length && <p className="muted">Episodes are coming soon.</p>}
            </div>
          </div>
        </div>
      </section>

      {/* INSIGHTS */}
      {posts.length > 0 && (
        <section className="section" id="insights" aria-labelledby="ins-h">
          <div className="wrap">
            <div className="shead">
              <div><p className="eyebrow">Writing &amp; thought leadership</p><h2 id="ins-h">Notes from<br />the register.</h2></div>
              <p className="shead__note">Short, practical pieces on supplier risk, governance and regulatory assurance, written between book chapters.</p>
            </div>
            <div className="ins__grid">
              {posts.slice(0, 4).map((p) => (
                <Link className="post reveal" to={`/blog/${p.slug}`} key={p.id}>
                  <p className="mono post__cat">Article</p><h3>{p.title}</h3><p>{p.summary}</p>
                  <span className="post__foot"><span>{fmtDate(p.published_at)}</span><span aria-hidden="true">→</span></span>
                </Link>
              ))}
            </div>
            <div className="ins__more"><Link to="/blog" className="btn secondary">Read all articles <span className="arw" aria-hidden="true">→</span></Link></div>
          </div>
        </section>
      )}

      {/* AUTHOR */}
      {site && (
        <section className="section" id="author" aria-labelledby="author-h" style={{ background: "var(--paper-2)" }}>
          <div className="wrap author__grid">
            <div className="portrait reveal">
              <div className="portrait__frame">{site.author_photo_url ? <img src={site.author_photo_url} alt={`Portrait of ${site.author_name}`} /> : <p>Author portrait<br /><span style={{ fontSize: ".75rem" }}>Add a photo in Dashboard → Settings</span></p>}</div>
              <div className="portrait__cap"><span>{site.author_name}</span><span>TPRM</span></div>
            </div>
            <div className="author__body">
              <p className="eyebrow">About the author</p>
              <h2 id="author-h">The question after<br />the questionnaire.</h2>
              {site.author_bio.split("\n\n").slice(0, 2).map((p, i) => <p key={i}>{p}</p>)}
              {site.author_experience.length > 0 && <ul className="specs" aria-label="Areas of specialisation" style={{ marginTop: "1.5rem" }}>{site.author_experience.map((x) => <li key={x}>{x}</li>)}</ul>}
              <div className="row" style={{ marginTop: "1.5rem" }}>
                <Link to="/author" className="btn secondary">More about the author</Link>
                <div className="socials" style={{ marginLeft: ".5rem" }}>{site.social_links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ADVISORY */}
      <section className="section dark" id="advisory" aria-labelledby="adv-h">
        <div className="wrap">
          <div className="shead">
            <div><p className="eyebrow">{consulting}</p><h2 id="adv-h">Bring me the<br />awkward problem.</h2></div>
            <p className="mono shead__meta"><span>Independent consulting</span></p>
          </div>
          <div className="adv__grid">
            <ul className="svc">{services.map(([t, d, tag]) => <li key={t}><div><h4>{t}</h4><p>{d}</p></div><span>{tag}</span></li>)}</ul>
            <div className="adv__contact">
              <h3>Start a conversation</h3>
              <p>Tell me what you are dealing with. It takes about a minute, and I reply personally.</p>
              <Link to="/consulting" className="btn wide" onClick={cta("home_advisory")}>Send an enquiry <span className="arw" aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
