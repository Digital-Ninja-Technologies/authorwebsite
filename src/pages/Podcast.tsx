import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { ErrorBox, Loading } from "../components/ui";
import { Seo } from "../components/Seo";
import { fmtDate, useAsync, youtubeId } from "../lib";
import { track } from "../analytics";

export default function Podcast() {
  const { data, loading, error } = useAsync(() => api.getEpisodes());
  return (
    <section className="section">
      <Seo title="Podcast" description="Audio-first chapter reviews and conversations on third-party risk management." />
      <div className="container narrow">
        <p className="eyebrow">Podcast</p><h1 style={{ fontSize: "2.4rem" }}>Episodes</h1>
        {loading && <Loading />}{error && <ErrorBox message={error} />}
        {data?.map((e) => (
          <div className="list-item" key={e.id}>
            <span className="muted">{fmtDate(e.published_at)}{e.chapter && ` · ${e.chapter}`}</span>
            <h3><Link to={`/podcast/${e.id}`}>{e.title}</Link></h3>
            <p className="muted">{e.description}</p>
          </div>
        ))}
        {data && !data.length && <div className="state">Episodes are coming soon.</div>}
      </div>
    </section>
  );
}

export function Episode() {
  const { id = "" } = useParams();
  const { data: all, loading, error } = useAsync(() => api.getEpisodes());
  const { data: books } = useAsync(() => api.getBooks());
  if (loading) return <Loading />;
  const ep = all?.find((e) => e.id === id);
  if (error || !ep) return <div className="container"><ErrorBox message={error ?? "Episode not found"} /></div>;
  const vid = youtubeId(ep.youtube_url);
  const book = books?.find((b) => b.id === ep.book_id);
  return (
    <section className="section"><div className="container narrow stack">
      <Seo title={ep.title} description={ep.description} />
      <p className="eyebrow">Podcast · {fmtDate(ep.published_at)}</p>
      <h1 style={{ fontSize: "2.2rem" }}>{ep.title}</h1>
      {vid ? (
        <div className="video" onClick={() => track("podcast_play", { episode: ep.id })}>
          <iframe src={`https://www.youtube-nocookie.com/embed/${vid}`} title={ep.title} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
        </div>
      ) : <a className="btn" href={ep.youtube_url} target="_blank" rel="noopener noreferrer">Watch on YouTube</a>}
      <p>{ep.description}</p>
      {book && <p className="muted">Related book: <Link to={`/books/${book.slug}`}>{book.title}</Link>{ep.chapter && ` (${ep.chapter})`}</p>}
      <Link to="/podcast">← All episodes</Link>
    </div></section>
  );
}
