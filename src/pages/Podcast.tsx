import { useState } from "react";
import { Link, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { api, type Episode as Ep, type SiteSettings } from "../api";
import { ErrorBox, Loading } from "../components/ui";
import { PostArt } from "../components/blog";
import { Seo } from "../components/Seo";
import { fmtDate, spotifyEmbed, useAsync, youtubeId } from "../lib";
import { track } from "../analytics";

function Thumb({ ep }: { ep: Ep }) {
  const id = youtubeId(ep.youtube_url);
  const [ok, setOk] = useState(true);
  return (
    <span className="ep-thumb">
      <PostArt seed={ep.id + ep.title} />
      {id && ok && <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" onError={() => setOk(false)} />}
      <span className="ep-thumb__play" aria-hidden="true"><svg viewBox="0 0 9 11"><path d="M0 0l9 5.5L0 11z" /></svg></span>
      {ep.duration && <span className="ep-thumb__dur">{ep.duration}</span>}
    </span>
  );
}

export function Player({ ep, autoplay }: { ep: Ep; autoplay?: boolean }) {
  const hit = () => track("podcast_play", { episode: ep.id });
  if (ep.type === "audio") {
    const link = ep.audio_url ?? "";
    const sp = spotifyEmbed(link);
    if (sp) return <iframe className="spotify" src={sp} title={ep.title} height="152" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" onLoad={hit} />;
    if (/\.(mp3|m4a|wav|ogg)(\?|$)/i.test(link)) return <audio controls preload="none" src={link} autoPlay={autoplay} style={{ width: "100%" }} onPlay={hit} />;
    return link ? <a className="btn" href={link} target="_blank" rel="noopener noreferrer" onClick={hit}>Listen to this episode</a> : null;
  }
  const id = youtubeId(ep.youtube_url);
  if (id) return (
    <div className="video" onClick={hit}>
      <iframe src={`https://www.youtube-nocookie.com/embed/${id}${autoplay ? "?autoplay=1" : ""}`} title={ep.title} loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
    </div>
  );
  return <a className="btn" href={ep.youtube_url} target="_blank" rel="noopener noreferrer">Watch on YouTube</a>;
}

export default function Podcast() {
  const { site } = useOutletContext<{ site: SiteSettings | null }>();
  const { data, loading, error } = useAsync(() => api.getEpisodes());
  const [sp, setSp] = useSearchParams();
  const tab = sp.get("t") === "audio" ? "audio" : "video";
  const [playing, setPlaying] = useState<string | null>(null);
  const all = data ?? [];
  const video = all.filter((e) => e.type === "video"); const audio = all.filter((e) => e.type === "audio");
  const list = tab === "video" ? video : audio;
  const lead = tab === "video" ? video[0] : null;

  return (
    <>
      <Seo title="Podcast" description="Video conversations and audio chapter reviews on third-party risk management." />
      <section className="pod-hero dark">
        <div className="wrap pod-hero__row"><div className="pod-hero__box"><p className="eyebrow">The podcast</p><h1>The TPRM Podcast</h1></div>
          <svg className="pod-mic" viewBox="0 0 200 260" role="img" aria-label="Podcast microphone illustration">
            <ellipse cx="100" cy="246" rx="62" ry="8" fill="rgba(0,0,0,.25)" />
            <rect x="92" y="196" width="16" height="44" fill="#B4863F" />
            <rect x="60" y="238" width="80" height="8" rx="4" fill="#D8B47B" />
            <path d="M44 112v18a56 56 0 0 0 112 0v-18" fill="none" stroke="#D8B47B" strokeWidth="8" strokeLinecap="round" />
            <rect x="68" y="20" width="64" height="130" rx="32" fill="#EFEDE6" />
            <g stroke="#0B1F22" strokeWidth="3" opacity=".55"><path d="M68 54h64M68 76h64M68 98h64M68 120h64" /><path d="M100 20v130" /></g>
            <rect x="68" y="20" width="64" height="130" rx="32" fill="none" stroke="#B4863F" strokeWidth="5" />
            <g fill="none" stroke="#D8B47B" strokeWidth="4" strokeLinecap="round" opacity=".7"><path d="M20 70q-10 40 0 80" /><path d="M180 70q10 40 0 80" /><path d="M6 56q-18 54 0 108" opacity=".45" /><path d="M194 56q18 54 0 108" opacity=".45" /></g>
          </svg></div>
      </section>

      <section className="pod-intro wrap">
        <div className="pod-art" aria-hidden="true"><div><b>TPRM</b><span>Podcast</span><i /></div></div>
        <div>
          <p className="lede" style={{ maxWidth: "62ch" }}>Welcome to the podcast on third-party risk. Each episode takes one idea from the books and pushes it into the messy part: live case studies, supplier incidents, regulatory expectations and what good practice looks like when the deadline is Friday.</p>
          <p className="muted" style={{ marginTop: "1rem", maxWidth: "62ch" }}>Watch the full video conversations on YouTube, or listen to the short audio chapter reviews on Spotify.</p>
          <div className="row" style={{ marginTop: "1.5rem" }}>
            {site?.youtube_channel_url && <a className="btn" href={site.youtube_channel_url} target="_blank" rel="noopener noreferrer">Subscribe on YouTube</a>}
            <Link className="btn secondary" to="/books">Read the books</Link>
          </div>
        </div>
      </section>

      <section className="wrap pod-main">
        <div className="tabs" role="tablist" aria-label="Podcast format">
          {([["video", "Video podcast", video.length], ["audio", "Audio podcast", audio.length]] as const).map(([k, label, n]) => (
            <button key={k} role="tab" id={`tab-${k}`} aria-selected={tab === k} aria-controls="pod-panel" className={tab === k ? "on" : ""} onClick={() => { setSp(k === "video" ? {} : { t: k }); setPlaying(null); }}>{label} <i>{n}</i></button>
          ))}
        </div>

        <div id="pod-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {loading && <Loading />}{error && <ErrorBox message={error} />}

          {tab === "video" && lead && (
            <div className="pod-lead reveal">
              <Player ep={lead} />
              <div><p className="eyebrow">Latest video</p><h2><Link to={`/podcast/${lead.id}`}>{lead.title}</Link></h2><p className="muted">{lead.description}</p>
                <p className="pcard__meta" style={{ margin: "1rem 0" }}>{fmtDate(lead.published_at)}{lead.chapter && ` · ${lead.chapter}`}{lead.duration && ` · ${lead.duration}`}</p>
                <Link to={`/podcast/${lead.id}`} className="btn secondary">Episode details</Link></div>
            </div>
          )}

          {tab === "video" && (
            <div className="pgrid" style={{ marginTop: "2.5rem" }}>
              {video.slice(1).map((e) => (
                <article key={e.id} className="pcard reveal">
                  <Link to={`/podcast/${e.id}`} className="pcard__media" aria-hidden="true" tabIndex={-1}><Thumb ep={e} /></Link>
                  <span className="pcard__cat">{e.chapter || "Video"}</span>
                  <h3><Link to={`/podcast/${e.id}`}>{e.title}</Link></h3>
                  <p className="pcard__meta">{fmtDate(e.published_at)}</p>
                </article>
              ))}
            </div>
          )}

          {tab === "audio" && (
            <ol className="aud">
              {audio.map((e, i) => (
                <li key={e.id} className="aud__row reveal">
                  <button className="aud__play" onClick={() => setPlaying(playing === e.id ? null : e.id)} aria-label={`${playing === e.id ? "Close player for" : "Play"} ${e.title}`} aria-expanded={playing === e.id}>
                    <svg viewBox="0 0 9 11"><path d="M0 0l9 5.5L0 11z" /></svg>
                  </button>
                  <div className="aud__main">
                    <p className="mono muted">EP {String(audio.length - i).padStart(2, "0")}{e.chapter && ` · ${e.chapter}`}</p>
                    <h3><Link to={`/podcast/${e.id}`}>{e.title}</Link></h3>
                    <p className="muted">{e.description}</p>
                    {playing === e.id && <div style={{ marginTop: "1rem" }}><Player ep={e} autoplay /></div>}
                  </div>
                  <p className="pcard__meta aud__meta">{fmtDate(e.published_at)}<br />{e.duration}</p>
                </li>
              ))}
            </ol>
          )}

          {!loading && !error && !list.length && <div className="state">{tab === "video" ? "Video episodes" : "Audio episodes"} are coming soon.</div>}
        </div>
      </section>
    </>
  );
}

export function Episode() {
  const { id = "" } = useParams();
  const { data: all, loading, error } = useAsync(() => api.getEpisodes());
  const { data: books } = useAsync(() => api.getBooks());
  if (loading) return <Loading />;
  const ep = all?.find((e) => e.id === id);
  if (error || !ep) return <div className="container"><ErrorBox message={error ?? "Episode not found"} /></div>;
  const book = books?.find((b) => b.id === ep.book_id);
  const more = (all ?? []).filter((e) => e.type === ep.type && e.id !== ep.id).slice(0, 3);
  return (
    <section className="section"><div className="container narrow stack">
      <Seo title={ep.title} description={ep.description} />
      <p className="crumbs"><Link to="/podcast">Podcast</Link> <span aria-hidden="true">/</span> <Link to={ep.type === "audio" ? "/podcast?t=audio" : "/podcast"}>{ep.type === "audio" ? "Audio" : "Video"}</Link></p>
      <h1>{ep.title}</h1>
      <p className="pcard__meta">{fmtDate(ep.published_at)}{ep.chapter && ` · ${ep.chapter}`}{ep.duration && ` · ${ep.duration}`}</p>
      <Player ep={ep} />
      <p>{ep.description}</p>
      {book && <p className="muted">Related book: <Link to={`/books/${book.slug}`}>{book.title}</Link>{ep.chapter && ` (${ep.chapter})`}</p>}
      {more.length > 0 && <div style={{ marginTop: "2.5rem" }}><h2 className="blog-h" style={{ marginBottom: "1rem" }}>More {ep.type} episodes</h2>
        {more.map((m) => <div className="list-item" key={m.id}><h3><Link to={`/podcast/${m.id}`}>{m.title}</Link></h3><p className="pcard__meta">{fmtDate(m.published_at)}</p></div>)}</div>}
    </div></section>
  );
}
